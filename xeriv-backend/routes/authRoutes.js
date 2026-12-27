const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { OAuth2Client } = require('google-auth-library');
const { z } = require('zod');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { protect, signUserToken } = require('../middleware/authMiddleware');
const {
    authLimiter,
    registerLimiter,
    isSafeUrl,
    validateStrongPassword,
    createZodValidator,
    writeAuditLog
} = require('../middleware/securityMiddleware');

const router = express.Router();

const BCRYPT_ROUNDS = 12;
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;
const GOOGLE_HTTP_TIMEOUT_MS = 5000;
const GENERIC_AUTH_ERROR = 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
const SAVED_ARTICLE_PROJECTION =
    'articleTitle title articleExcerpt excerpt category tags readingTime contentType views createdAt publishedAt slug status authorName';

let cachedGoogleClient = null;
let cachedGoogleClientId = '';
let dummyHashPromise = null;

const getGoogleClient = () => {
    const clientId = process.env.GOOGLE_CLIENT_ID || '';
    if (!cachedGoogleClient || cachedGoogleClientId !== clientId) {
        cachedGoogleClient = new OAuth2Client(clientId);
        cachedGoogleClientId = clientId;
    }
    return cachedGoogleClient;
};

const getDummyPasswordHash = () => {
    if (!dummyHashPromise) {
        dummyHashPromise = bcrypt.hash(crypto.randomBytes(24).toString('hex'), BCRYPT_ROUNDS);
    }
    return dummyHashPromise;
};

const emailSchema = z
    .string({ error: 'صيغة البريد الإلكتروني غير صالحة.' })
    .trim()
    .toLowerCase()
    .min(3, { error: 'يرجى إدخال بريد إلكتروني صالح.' })
    .max(254, { error: 'البريد الإلكتروني طويل جداً.' })
    .pipe(z.email({ error: 'صيغة البريد الإلكتروني غير صالحة.' }));

const registerSchema = z.object({
    fullName: z
        .string({ error: 'الاسم الكامل مطلوب.' })
        .trim()
        .min(2, { error: 'الاسم الكامل يجب أن يكون بين 2 و100 حرف.' })
        .max(100, { error: 'الاسم الكامل يجب أن يكون بين 2 و100 حرف.' }),
    email: emailSchema,
    password: z
        .string({ error: 'صيغة كلمة المرور غير صالحة.' })
        .min(1, { error: 'كلمة المرور مطلوبة.' })
        .max(128, { error: 'كلمة المرور طويلة جداً.' }),
    companyName: z
        .string({ error: 'صيغة اسم الشركة غير صالحة.' })
        .trim()
        .max(120, { error: 'اسم الشركة طويل جداً.' })
        .optional()
        .default('')
});

const loginSchema = z.object({
    email: emailSchema,
    password: z
        .string({ error: 'يرجى إدخال البريد الإلكتروني وكلمة المرور.' })
        .min(1, { error: 'يرجى إدخال البريد الإلكتروني وكلمة المرور.' })
        .max(128, { error: 'صيغة كلمة المرور غير صالحة.' })
});

const googleSchema = z.object({
    credential: z
        .string({ error: 'رمز مصادقة Google مفقود.' })
        .trim()
        .min(20, { error: 'رمز مصادقة Google غير صالح.' })
        .max(4096, { error: 'رمز مصادقة Google غير صالح.' })
});

const formatUserResponse = (userDoc, { hasPassword, hasGoogle } = {}) => {
    if (!userDoc) return null;
    const raw = userDoc.toObject ? userDoc.toObject() : { ...userDoc };
    const resolvedHasPassword =
        typeof hasPassword === 'boolean' ? hasPassword : Boolean(raw.password);
    const resolvedHasGoogle =
        typeof hasGoogle === 'boolean' ? hasGoogle : Boolean(raw.googleId);

    delete raw.password;
    delete raw.googleId;
    delete raw.__v;
    delete raw.failedLoginAttempts;
    delete raw.lockUntil;
    delete raw.tokenVersion;

    if (Array.isArray(raw.savedArticles)) {
        raw.savedArticles = raw.savedArticles.filter((art) => {
            if (!art) return false;
            if (typeof art === 'object' && art.status === 'draft') return false;
            return true;
        });
    }

    return {
        ...raw,
        hasPassword: resolvedHasPassword,
        hasGoogle: resolvedHasGoogle
    };
};

const safePopulateSavedArticles = async (userDoc) => {
    try {
        await userDoc.populate({
            path: 'savedArticles',
            match: { status: { $ne: 'draft' } },
            select: SAVED_ARTICLE_PROJECTION
        });
    } catch {
        // تجاوز خطأ populate إذا كان الحساب يشير إلى مقال محذوف
    }
    return userDoc;
};

const verifyGoogleCredential = async (credential) => {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const isJwt = credential.split('.').length === 3;

    if (isJwt) {
        const ticket = await getGoogleClient().verifyIdToken({
            idToken: credential,
            audience: clientId
        });
        return ticket.getPayload();
    }

    // مسار انتقالي محصّن ضد Confused Deputy: نتحقق أولاً من tokeninfo قبل استدعاء userinfo
    const tokenInfoUrl = `https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(credential)}`;
    const infoRes = await fetch(tokenInfoUrl, {
        method: 'GET',
        signal: AbortSignal.timeout(GOOGLE_HTTP_TIMEOUT_MS)
    });
    if (!infoRes.ok) {
        throw new Error('tokeninfo_rejected');
    }
    const tokenInfo = await infoRes.json();

    const audMatches = tokenInfo?.aud === clientId || tokenInfo?.azp === clientId;
    const emailVerified = tokenInfo?.email_verified === 'true' || tokenInfo?.email_verified === true;
    if (!audMatches || !emailVerified || !tokenInfo?.email) {
        throw new Error('tokeninfo_mismatch');
    }

    const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        method: 'GET',
        headers: { Authorization: `Bearer ${credential}` },
        signal: AbortSignal.timeout(GOOGLE_HTTP_TIMEOUT_MS)
    });
    if (!userInfoRes.ok) {
        throw new Error('userinfo_rejected');
    }
    const userInfo = await userInfoRes.json();

    if (
        userInfo?.email_verified !== true ||
        String(userInfo?.email || '').trim().toLowerCase() !==
            String(tokenInfo.email).trim().toLowerCase() ||
        (tokenInfo.sub && userInfo.sub && String(tokenInfo.sub) !== String(userInfo.sub))
    ) {
        throw new Error('userinfo_mismatch');
    }

    return userInfo;
};

router.post('/register', registerLimiter, createZodValidator({ body: registerSchema }), async (req, res) => {
    try {
        const { fullName, email: normalizedEmail, password, companyName } = req.validatedBody;

        const passCheck = validateStrongPassword(password, {
            role: 'client',
            email: normalizedEmail
        });
        if (!passCheck.ok) {
            return res.status(400).json({ success: false, error: passCheck.error });
        }

        const existingUser = await User.findOne({ email: normalizedEmail }).select('_id').lean();
        if (existingUser) {
            return res.status(400).json({ success: false, error: 'هذا البريد الإلكتروني مسجل مسبقاً.' });
        }

        const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);

        const user = await User.create({
            fullName,
            email: normalizedEmail,
            password: hashedPassword,
            authProvider: 'local',
            companyName,
            role: 'client',
            isActive: true,
            exp: 100,
            tokenVersion: 0,
            failedLoginAttempts: 0,
            lockUntil: null,
            lastLoginAt: new Date()
        });

        const token = signUserToken(user);
        await writeAuditLog(AuditLog, {
            req,
            actor: user,
            action: 'auth.register',
            target: normalizedEmail,
            status: 'success'
        });

        return res.status(201).json({
            success: true,
            token,
            user: formatUserResponse(user, { hasPassword: true, hasGoogle: false })
        });
    } catch (error) {
        if (error && error.code === 11000) {
            return res.status(400).json({ success: false, error: 'هذا البريد الإلكتروني مسجل مسبقاً.' });
        }
        console.error('❌ Register Error:', error.message);
        return res.status(500).json({ success: false, error: 'حدث خطأ أثناء إنشاء الحساب.' });
    }
});

router.post('/login', authLimiter, createZodValidator({ body: loginSchema }), async (req, res) => {
    try {
        const { email: normalizedEmail, password } = req.validatedBody;

        const user = await User.findOne({ email: normalizedEmail }).select('+password +googleId');
        if (!user) {
            await bcrypt.compare(password, await getDummyPasswordHash());
            await writeAuditLog(AuditLog, {
                req,
                actor: { fullName: 'Anonymous', role: 'guest' },
                action: 'auth.login_failed',
                target: normalizedEmail,
                status: 'failure',
                metadata: { reason: 'user_not_found' }
            });
            return res.status(401).json({ success: false, error: GENERIC_AUTH_ERROR });
        }

        const now = Date.now();
        if (user.lockUntil && new Date(user.lockUntil).getTime() > now) {
            await writeAuditLog(AuditLog, {
                req,
                actor: user,
                action: 'auth.login_blocked_locked',
                target: normalizedEmail,
                status: 'denied'
            });
            return res.status(429).json({
                success: false,
                code: 'ACCOUNT_LOCKED',
                error: 'تم قفل المحاولات مؤقتاً لأسباب أمنية. يرجى المحاولة بعد 15 دقيقة.'
            });
        }

        if (!user.password) {
            await bcrypt.compare(password, await getDummyPasswordHash());
            await writeAuditLog(AuditLog, {
                req,
                actor: user,
                action: 'auth.login_failed',
                target: normalizedEmail,
                status: 'failure',
                metadata: { reason: 'no_local_password' }
            });
            return res.status(401).json({ success: false, error: GENERIC_AUTH_ERROR });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            const lockExpired = Boolean(user.lockUntil && new Date(user.lockUntil).getTime() <= now);
            let updatedAttempts = null;

            if (lockExpired) {
                updatedAttempts = await User.findOneAndUpdate(
                    { _id: user._id, lockUntil: { $lte: new Date(now) } },
                    { $set: { failedLoginAttempts: 1, lockUntil: null } },
                    { returnDocument: 'after' }
                )
                    .select('failedLoginAttempts')
                    .lean();
            }

            if (!updatedAttempts) {
                updatedAttempts = await User.findByIdAndUpdate(
                    user._id,
                    { $inc: { failedLoginAttempts: 1 } },
                    { returnDocument: 'after' }
                )
                    .select('failedLoginAttempts')
                    .lean();
            }

            const attempts = Number(updatedAttempts?.failedLoginAttempts || 0);
            if (attempts >= MAX_FAILED_ATTEMPTS) {
                const lockUntil = new Date(Date.now() + LOCK_DURATION_MS);
                await User.updateOne({ _id: user._id }, { $set: { lockUntil } });
                await writeAuditLog(AuditLog, {
                    req,
                    actor: user,
                    action: 'auth.account_locked',
                    target: normalizedEmail,
                    status: 'denied',
                    metadata: { attempts }
                });
                return res.status(429).json({
                    success: false,
                    code: 'ACCOUNT_LOCKED',
                    error: 'تم قفل المحاولات مؤقتاً بعد عدة محاولات خاطئة. يرجى المحاولة بعد 15 دقيقة.'
                });
            }

            await writeAuditLog(AuditLog, {
                req,
                actor: user,
                action: 'auth.login_failed',
                target: normalizedEmail,
                status: 'failure',
                metadata: { attempts }
            });
            return res.status(401).json({ success: false, error: GENERIC_AUTH_ERROR });
        }

        if (user.isActive === false) {
            await writeAuditLog(AuditLog, {
                req,
                actor: user,
                action: 'auth.login_blocked_suspended',
                target: normalizedEmail,
                status: 'denied'
            });
            return res.status(403).json({
                success: false,
                code: 'ACCOUNT_SUSPENDED',
                error: 'تم تعليق هذا الحساب من قبل الإدارة.'
            });
        }

        const hasPassword = Boolean(user.password);
        const hasGoogle = Boolean(user.googleId);

        const refreshedUser = await User.findOneAndUpdate(
            {
                _id: user._id,
                isActive: { $ne: false },
                $or: [
                    { lockUntil: null },
                    { lockUntil: { $exists: false } },
                    { lockUntil: { $lte: new Date() } }
                ]
            },
            {
                $set: {
                    failedLoginAttempts: 0,
                    lockUntil: null,
                    lastLoginAt: new Date()
                }
            },
            { returnDocument: 'after' }
        );

        if (!refreshedUser) {
            const recheck = await User.findById(user._id).select('isActive').lean();
            if (!recheck || recheck.isActive === false) {
                return res.status(403).json({
                    success: false,
                    code: 'ACCOUNT_SUSPENDED',
                    error: 'تم تعليق هذا الحساب من قبل الإدارة.'
                });
            }
            return res.status(429).json({
                success: false,
                code: 'ACCOUNT_LOCKED',
                error: 'تم قفل المحاولات مؤقتاً لأسباب أمنية. يرجى المحاولة بعد 15 دقيقة.'
            });
        }

        await safePopulateSavedArticles(refreshedUser);
        const token = signUserToken(refreshedUser);

        await writeAuditLog(AuditLog, {
            req,
            actor: refreshedUser,
            action:
                refreshedUser.role === 'admin' || refreshedUser.role === 'superadmin'
                    ? 'auth.admin_login'
                    : 'auth.login',
            target: normalizedEmail,
            status: 'success'
        });

        return res.json({
            success: true,
            token,
            user: formatUserResponse(refreshedUser, { hasPassword, hasGoogle })
        });
    } catch (error) {
        console.error('❌ Login Error:', error.message);
        return res.status(500).json({ success: false, error: 'حدث خطأ أثناء تسجيل الدخول.' });
    }
});

router.post('/google', authLimiter, createZodValidator({ body: googleSchema }), async (req, res) => {
    try {
        const { credential } = req.validatedBody;

        if (!process.env.GOOGLE_CLIENT_ID) {
            return res.status(500).json({
                success: false,
                error: 'إعدادات Google OAuth غير مكتملة على الخادم.'
            });
        }

        let payload;
        try {
            payload = await verifyGoogleCredential(credential);
        } catch (verifyErr) {
            console.error('❌ Google Token Verify Error:', verifyErr.message);
            await writeAuditLog(AuditLog, {
                req,
                actor: { fullName: 'Anonymous', role: 'guest' },
                action: 'auth.google_verify_failed',
                target: 'google_oauth',
                status: 'failure'
            });
            return res.status(401).json({
                success: false,
                error: 'فشل التحقق من رمز Google. تأكد من صلاحية الجلسة.'
            });
        }

        if (!payload || !payload.email || !payload.sub || payload.email_verified !== true) {
            return res.status(401).json({
                success: false,
                error: 'تعذر التحقق من بريد Google الإلكتروني.'
            });
        }

        const googleId = String(payload.sub).trim();
        const normalizedEmail = String(payload.email).trim().toLowerCase();
        const safeName = String(payload.name || '').trim().slice(0, 100);
        const rawPicture = typeof payload.picture === 'string' ? payload.picture.trim() : '';
        const safePicture =
            rawPicture && isSafeUrl(rawPicture, { allowRelative: false, allowEmpty: false })
                ? rawPicture
                : '';

        let user = await User.findOne({
            $or: [{ googleId }, { email: normalizedEmail }]
        }).select('+password +googleId');

        let hasPassword = false;
        let hasGoogle = true;

        if (user) {
            const existingUserId = user._id;
            if (user.isActive === false) {
                await writeAuditLog(AuditLog, {
                    req,
                    actor: user,
                    action: 'auth.google_login_blocked_suspended',
                    target: normalizedEmail,
                    status: 'denied'
                });
                return res.status(403).json({
                    success: false,
                    code: 'ACCOUNT_SUSPENDED',
                    error: 'تم تعليق هذا الحساب من قبل الإدارة.'
                });
            }

            const isPrivileged = user.role === 'admin' || user.role === 'superadmin';
            if (isPrivileged && !user.googleId) {
                await writeAuditLog(AuditLog, {
                    req,
                    actor: user,
                    action: 'auth.google_link_blocked_admin',
                    target: normalizedEmail,
                    status: 'denied'
                });
                return res.status(403).json({
                    success: false,
                    error: 'الربط التلقائي عبر Google غير مسموح لحسابات الإدارة. يرجى الدخول بكلمة المرور.'
                });
            }

            if (user.googleId && user.googleId !== googleId) {
                return res.status(409).json({
                    success: false,
                    error: 'هذا البريد مرتبط بحساب Google مختلف.'
                });
            }

            hasPassword = Boolean(user.password);
            hasGoogle = true;

            const updates = {
                failedLoginAttempts: 0,
                lockUntil: null,
                lastLoginAt: new Date()
            };
            if (!user.googleId) updates.googleId = googleId;
            if (safePicture && !user.avatar) updates.avatar = safePicture;
            if (hasPassword && (!user.authProvider || user.authProvider === 'local')) {
                updates.authProvider = 'hybrid';
            }
            if (!user.role) updates.role = 'client';
            if (!user.fullName || !String(user.fullName).trim()) {
                updates.fullName = safeName || normalizedEmail.split('@')[0];
            }

            const linkFilter = user.googleId
                ? { _id: existingUserId, isActive: { $ne: false }, googleId: user.googleId }
                : {
                      _id: existingUserId,
                      isActive: { $ne: false },
                      $or: [{ googleId: null }, { googleId: { $exists: false } }]
                  };

            user = await User.findOneAndUpdate(
                linkFilter,
                { $set: updates },
                { returnDocument: 'after' }
            );

            if (!user) {
                const recheck = await User.findById(existingUserId).select('isActive').lean();
                if (!recheck || recheck.isActive === false) {
                    return res.status(403).json({
                        success: false,
                        code: 'ACCOUNT_SUSPENDED',
                        error: 'تم تعليق هذا الحساب من قبل الإدارة.'
                    });
                }
                return res.status(409).json({
                    success: false,
                    error: 'تغيّرت حالة ربط Google بالتزامن مع طلبك. أعد المحاولة.'
                });
            }
        } else {
            user = await User.create({
                fullName: safeName || normalizedEmail.split('@')[0],
                email: normalizedEmail,
                googleId,
                avatar: safePicture,
                authProvider: 'google',
                role: 'client',
                isActive: true,
                exp: 100,
                tokenVersion: 0,
                failedLoginAttempts: 0,
                lockUntil: null,
                lastLoginAt: new Date()
            });
            hasPassword = false;
            hasGoogle = true;
        }

        await safePopulateSavedArticles(user);
        const token = signUserToken(user);

        await writeAuditLog(AuditLog, {
            req,
            actor: user,
            action:
                user.role === 'admin' || user.role === 'superadmin'
                    ? 'auth.admin_google_login'
                    : 'auth.google_login',
            target: normalizedEmail,
            status: 'success'
        });

        return res.json({
            success: true,
            token,
            user: formatUserResponse(user, { hasPassword, hasGoogle })
        });
    } catch (error) {
        if (error?.code === 11000) {
            return res.status(409).json({
                success: false,
                error: 'تعارض في ربط الحساب أو البريد الإلكتروني. أعد المحاولة.'
            });
        }
        console.error('❌ Google Auth DB Error:', error.message);
        return res.status(500).json({
            success: false,
            error: 'حدث خطأ أثناء ربط الحساب عبر Google.'
        });
    }
});

router.get('/me', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('+password +googleId');
        if (!user || user.isActive === false) {
            return res.status(403).json({
                success: false,
                code: 'ACCOUNT_SUSPENDED',
                error: 'الحساب غير متاح أو تم تعليقه.'
            });
        }

        const hasPassword = Boolean(user.password);
        const hasGoogle = Boolean(user.googleId);
        await safePopulateSavedArticles(user);

        return res.json({
            success: true,
            user: formatUserResponse(user, { hasPassword, hasGoogle })
        });
    } catch (error) {
        console.error('❌ Auth /me Error:', error.message);
        return res.status(500).json({ success: false, error: 'تعذر جلب بيانات الحساب.' });
    }
});

module.exports = router;