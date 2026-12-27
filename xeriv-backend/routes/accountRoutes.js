const express = require('express');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { rateLimit } = require('express-rate-limit');
const { z } = require('zod');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { protect, signUserToken } = require('../middleware/authMiddleware');
const {
    sensitiveLimiter,
    uploadLimiter,
    validateStrongPassword,
    createZodValidator,
    isSafeUrl,
    writeAuditLog
} = require('../middleware/securityMiddleware');

const router = express.Router();
router.use(protect);

const BCRYPT_ROUNDS = 12;
const FULL_NAME_MIN = 2;
const FULL_NAME_MAX = 100;
const COMPANY_NAME_MAX = 120;
const AVATAR_MAX_BYTES = 3 * 1024 * 1024; // 3MB
const AVATAR_MAX_INPUT_PIXELS = 25_000_000;

const profileLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, error: 'طلبات تحديث الملف الشخصي كثيرة جداً. انتظر قليلاً.' }
});

const AVATAR_DIR = path.join(__dirname, '..', 'uploads', 'avatars');
fs.mkdirSync(AVATAR_DIR, { recursive: true });

const ALLOWED_MIME_TYPES = new Set([
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp'
]);

const profileSchema = z
    .object({
        fullName: z
            .string({ error: 'صيغة الاسم الكامل غير صالحة.' })
            .trim()
            .min(FULL_NAME_MIN, { error: `يجب أن يكون الاسم الكامل بين ${FULL_NAME_MIN} و${FULL_NAME_MAX} حرف.` })
            .max(FULL_NAME_MAX, { error: `يجب أن يكون الاسم الكامل بين ${FULL_NAME_MIN} و${FULL_NAME_MAX} حرف.` })
            .optional(),
        companyName: z
            .string({ error: 'صيغة اسم الشركة غير صالحة.' })
            .trim()
            .max(COMPANY_NAME_MAX, { error: `يجب ألا يتجاوز اسم الشركة ${COMPANY_NAME_MAX} حرفاً.` })
            .optional()
    })
    .refine((data) => data.fullName !== undefined || data.companyName !== undefined, {
        error: 'لم يتم إرسال أي حقول صالحة للتحديث.'
    });

const changePasswordSchema = z.object({
    currentPassword: z
        .string({ error: 'يرجى إدخال كلمة المرور الحالية.' })
        .min(1, { error: 'يرجى إدخال كلمة المرور الحالية.' })
        .max(128, { error: 'صيغة كلمة المرور الحالية غير صالحة.' }),
    newPassword: z
        .string({ error: 'صيغة كلمة المرور الجديدة غير صالحة.' })
        .min(1, { error: 'يرجى إدخال كلمة المرور الجديدة.' })
        .max(128, { error: 'كلمة المرور الجديدة طويلة جداً.' }),
    confirmPassword: z.string().max(128).optional()
});

const setPasswordSchema = z.object({
    newPassword: z
        .string({ error: 'صيغة كلمة المرور غير صالحة.' })
        .min(1, { error: 'يرجى إدخال كلمة المرور الجديدة.' })
        .max(128, { error: 'كلمة المرور الجديدة طويلة جداً.' }),
    confirmPassword: z.string().max(128).optional()
});

const avatarUpload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: AVATAR_MAX_BYTES, files: 1 },
    fileFilter: (_req, file, cb) => {
        if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
            return cb(new Error('صيغة الصورة غير مدعومة. المسموح به فقط: JPG أو PNG أو WebP.'));
        }
        return cb(null, true);
    }
});

const handleAvatarUpload = (req, res, next) => {
    avatarUpload.single('avatar')(req, res, (err) => {
        if (!err) return next();
        if (err instanceof multer.MulterError) {
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.status(413).json({
                    success: false,
                    error: 'حجم الصورة يتجاوز الحد المسموح به (3 ميجابايت كحد أقصى).'
                });
            }
            return res.status(400).json({
                success: false,
                error: 'يرجى إرفاق ملف صورة واحد فقط بصيغة JPG أو PNG أو WebP.'
            });
        }
        return res.status(400).json({
            success: false,
            error: err.message || 'تعذر رفع الصورة الشخصية.'
        });
    });
};

const safeUnlink = async (filePath) => {
    if (!filePath) return;
    try {
        await fs.promises.unlink(filePath);
    } catch {
        // تجاهل إذا كان الملف غير موجود
    }
};

const safeRemoveLocalAvatar = async (avatarUrl) => {
    if (!avatarUrl || typeof avatarUrl !== 'string') return;
    let pathname = avatarUrl.trim();
    if (!pathname.startsWith('/')) {
        try {
            pathname = new URL(pathname).pathname;
        } catch {
            return;
        }
    }

    if (!pathname.startsWith('/uploads/avatars/')) return;
    const fileName = path.basename(pathname);
    if (!/^avatar_[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(fileName)) return;

    const resolvedDir = path.resolve(AVATAR_DIR);
    const targetPath = path.resolve(resolvedDir, fileName);
    if (!targetPath.startsWith(resolvedDir + path.sep)) return;

    await safeUnlink(targetPath);
};

// لا يثق بـ Host أو x-forwarded-proto لمنع Host Header Injection
const buildPublicAvatarUrl = (filename) => {
    const relativePath = `/uploads/avatars/${filename}`;
    const configuredBase = String(process.env.PUBLIC_API_URL || '').trim().replace(/\/+$/, '');
    if (configuredBase && isSafeUrl(configuredBase, { allowRelative: false, allowEmpty: false })) {
        return `${configuredBase}${relativePath}`;
    }
    return relativePath;
};

const buildAccountPayload = (userDoc, flags = {}) => {
    const raw = userDoc.toObject ? userDoc.toObject() : { ...userDoc };
    const hasPassword =
        typeof flags.hasPassword === 'boolean' ? flags.hasPassword : Boolean(raw.password);
    const hasGoogle =
        typeof flags.hasGoogle === 'boolean' ? flags.hasGoogle : Boolean(raw.googleId);
    const tokenVersion = Number.isInteger(raw.tokenVersion) ? raw.tokenVersion : 0;

    delete raw.password;
    delete raw.googleId;
    delete raw.__v;
    delete raw.failedLoginAttempts;
    delete raw.lockUntil;
    delete raw.tokenVersion;

    return {
        user: {
            ...raw,
            hasPassword,
            hasGoogle
        },
        security: {
            authProvider: raw.authProvider || 'local',
            hasPassword,
            hasGoogle,
            canSetPassword: !hasPassword,
            canChangePassword: hasPassword,
            passwordChangedAt: raw.passwordChangedAt || null,
            tokenVersion
        }
    };
};

// 1. جلب بيانات الحساب وحالة الأمان
router.get('/', async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('+password +googleId');
        if (!user || user.isActive === false) {
            return res.status(403).json({
                success: false,
                code: 'ACCOUNT_SUSPENDED',
                error: 'الحساب غير متاح أو تم تعليقه من قبل الإدارة.'
            });
        }

        return res.json({
            success: true,
            ...buildAccountPayload(user, {
                hasPassword: Boolean(user.password),
                hasGoogle: Boolean(user.googleId)
            })
        });
    } catch (error) {
        console.error('❌ Account Fetch Error:', error.message);
        return res.status(500).json({ success: false, error: 'تعذر جلب إعدادات الحساب.' });
    }
});

// 2. تحديث الاسم الكامل واسم الشركة فقط
router.patch(
    '/profile',
    profileLimiter,
    createZodValidator({ body: profileSchema }),
    async (req, res) => {
        try {
            const updates = {};
            if (req.validatedBody.fullName !== undefined) updates.fullName = req.validatedBody.fullName;
            if (req.validatedBody.companyName !== undefined) updates.companyName = req.validatedBody.companyName;

            const updatedUser = await User.findOneAndUpdate(
                { _id: req.user.id, isActive: { $ne: false } },
                { $set: updates },
                { returnDocument: 'after', runValidators: true }
            ).select('+password +googleId');

            if (!updatedUser) {
                return res.status(403).json({
                    success: false,
                    code: 'ACCOUNT_SUSPENDED',
                    error: 'الحساب غير متاح أو تم تعليقه.'
                });
            }

            await writeAuditLog(AuditLog, {
                req,
                actor: updatedUser,
                action: 'account.profile_updated',
                target: updatedUser.email,
                status: 'success',
                metadata: { fields: Object.keys(updates) }
            });

            return res.json({
                success: true,
                message: 'تم حفظ بيانات الملف الشخصي بنجاح.',
                ...buildAccountPayload(updatedUser, {
                    hasPassword: Boolean(updatedUser.password),
                    hasGoogle: Boolean(updatedUser.googleId)
                })
            });
        } catch (error) {
            console.error('❌ Update Profile Error:', error.message);
            return res.status(500).json({ success: false, error: 'تعذر تحديث بيانات الملف الشخصي.' });
        }
    }
);

// 3. رفع / استبدال الصورة الشخصية (إعادة ترميز كاملة بـ sharp إلى WebP وحذف EXIF)
router.post('/avatar', uploadLimiter, handleAvatarUpload, async (req, res) => {
    if (!req.file || !req.file.buffer) {
        return res.status(400).json({ success: false, error: 'يرجى اختيار صورة لرفعها.' });
    }

    let existingUser;
    try {
        existingUser = await User.findById(req.user.id).select('avatar isActive email fullName role');
        if (!existingUser || existingUser.isActive === false) {
            return res.status(403).json({
                success: false,
                code: 'ACCOUNT_SUSPENDED',
                error: 'الحساب غير متاح أو تم تعليقه.'
            });
        }
    } catch (err) {
        console.error('❌ Avatar User Fetch Error:', err.message);
        return res.status(500).json({ success: false, error: 'تعذر التحقق من الحساب.' });
    }

    let processedBuffer;
    try {
        processedBuffer = await sharp(req.file.buffer, {
            limitInputPixels: AVATAR_MAX_INPUT_PIXELS,
            animated: false
        })
            .rotate()
            .resize(512, 512, { fit: 'cover', position: 'centre' })
            .webp({ quality: 85 })
            .toBuffer();
    } catch {
        return res.status(400).json({
            success: false,
            error: 'الملف المرفوع ليس صورة صالحة أو أبعاده تتجاوز الحد الآمن.'
        });
    }

    const fileName = `avatar_${Date.now()}_${crypto.randomBytes(12).toString('hex')}.webp`;
    const resolvedDir = path.resolve(AVATAR_DIR);
    const targetPath = path.resolve(resolvedDir, fileName);
    if (!targetPath.startsWith(resolvedDir + path.sep)) {
        return res.status(400).json({ success: false, error: 'مسار الحفظ غير صالح.' });
    }

    try {
        await fs.promises.writeFile(targetPath, processedBuffer, { flag: 'wx' });
        const previousAvatar = existingUser.avatar;
        const avatarUrl = buildPublicAvatarUrl(fileName);

        const updatedUser = await User.findOneAndUpdate(
            { _id: req.user.id, isActive: { $ne: false } },
            { $set: { avatar: avatarUrl } },
            { returnDocument: 'after' }
        ).select('+password +googleId');

        if (!updatedUser) {
            await safeUnlink(targetPath);
            return res.status(403).json({
                success: false,
                code: 'ACCOUNT_SUSPENDED',
                error: 'الحساب غير متاح أو تم تعليقه.'
            });
        }

        if (previousAvatar && previousAvatar !== avatarUrl) {
            await safeRemoveLocalAvatar(previousAvatar);
        }

        await writeAuditLog(AuditLog, {
            req,
            actor: updatedUser,
            action: 'account.avatar_updated',
            target: updatedUser.email,
            status: 'success'
        });

        return res.json({
            success: true,
            message: 'تم تحديث الصورة الشخصية بنجاح.',
            avatar: avatarUrl,
            ...buildAccountPayload(updatedUser, {
                hasPassword: Boolean(updatedUser.password),
                hasGoogle: Boolean(updatedUser.googleId)
            })
        });
    } catch (error) {
        await safeUnlink(targetPath);
        console.error('❌ Avatar Upload Error:', error.message);
        return res.status(500).json({ success: false, error: 'تعذر حفظ الصورة الشخصية.' });
    }
});

// 4. إزالة الصورة الشخصية
router.delete('/avatar', profileLimiter, async (req, res) => {
    try {
        const existingUser = await User.findById(req.user.id).select('avatar isActive');
        if (!existingUser || existingUser.isActive === false) {
            return res.status(403).json({
                success: false,
                code: 'ACCOUNT_SUSPENDED',
                error: 'الحساب غير متاح أو تم تعليقه.'
            });
        }

        const previousAvatar = existingUser.avatar;
        const updatedUser = await User.findOneAndUpdate(
            { _id: req.user.id, isActive: { $ne: false } },
            { $set: { avatar: '' } },
            { returnDocument: 'after' }
        ).select('+password +googleId');

        if (!updatedUser) {
            return res.status(403).json({
                success: false,
                code: 'ACCOUNT_SUSPENDED',
                error: 'الحساب غير متاح أو تم تعليقه.'
            });
        }

        if (previousAvatar) {
            await safeRemoveLocalAvatar(previousAvatar);
        }

        await writeAuditLog(AuditLog, {
            req,
            actor: updatedUser,
            action: 'account.avatar_deleted',
            target: updatedUser.email,
            status: 'success'
        });

        return res.json({
            success: true,
            message: 'تمت إزالة الصورة الشخصية.',
            avatar: '',
            ...buildAccountPayload(updatedUser, {
                hasPassword: Boolean(updatedUser.password),
                hasGoogle: Boolean(updatedUser.googleId)
            })
        });
    } catch (error) {
        console.error('❌ Avatar Delete Error:', error.message);
        return res.status(500).json({ success: false, error: 'تعذر إزالة الصورة الشخصية.' });
    }
});

// 5. تغيير كلمة المرور (للحسابات local أو hybrid)
router.post(
    '/password/change',
    sensitiveLimiter,
    createZodValidator({ body: changePasswordSchema }),
    async (req, res) => {
        try {
            const { currentPassword, newPassword, confirmPassword } = req.validatedBody;

            const user = await User.findById(req.user.id).select('+password +googleId');
            if (!user || user.isActive === false) {
                return res.status(403).json({
                    success: false,
                    code: 'ACCOUNT_SUSPENDED',
                    error: 'الحساب غير متاح أو تم تعليقه.'
                });
            }

            if (!user.password) {
                return res.status(400).json({
                    success: false,
                    error: 'هذا الحساب مرتبط بـ Google ولا يملك كلمة مرور محلية بعد. استخدم خيار إنشاء كلمة مرور.'
                });
            }

            const checkNew = validateStrongPassword(newPassword, {
                role: user.role,
                email: user.email
            });
            if (!checkNew.ok) {
                return res.status(400).json({ success: false, error: checkNew.error });
            }

            if (confirmPassword !== undefined && confirmPassword !== newPassword) {
                return res.status(400).json({
                    success: false,
                    error: 'تأكيد كلمة المرور غير مطابق لكلمة المرور الجديدة.'
                });
            }

            // نُبقي 400 وليس 401 حتى لا تظن AuthContext أن الجلسة انتهت وتُخرج المستخدم
            const isCurrentValid = await bcrypt.compare(currentPassword, user.password);
            if (!isCurrentValid) {
                await writeAuditLog(AuditLog, {
                    req,
                    actor: user,
                    action: 'account.password_change_failed',
                    target: user.email,
                    status: 'failure'
                });
                return res.status(400).json({
                    success: false,
                    error: 'كلمة المرور الحالية غير صحيحة.'
                });
            }

            const isSameAsOld = await bcrypt.compare(newPassword, user.password);
            if (isSameAsOld) {
                return res.status(400).json({
                    success: false,
                    error: 'كلمة المرور الجديدة يجب أن تكون مختلفة عن الحالية.'
                });
            }

            const hashedPassword = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
            const hasGoogle = Boolean(user.googleId);

            const setFields = {
                password: hashedPassword,
                passwordChangedAt: new Date(),
                failedLoginAttempts: 0,
                lockUntil: null
            };
            if (hasGoogle && user.authProvider !== 'hybrid') {
                setFields.authProvider = 'hybrid';
            }

            // مقارنة ذرية مع password السابق وإلزام isActive لتفادي سباق التعليق أو التعديل المتزامن
            const updatedUser = await User.findOneAndUpdate(
                {
                    _id: req.user.id,
                    isActive: { $ne: false },
                    password: user.password
                },
                {
                    $set: setFields,
                    $inc: { tokenVersion: 1 }
                },
                { returnDocument: 'after' }
            );

            if (!updatedUser) {
                const recheck = await User.findById(req.user.id).select('isActive').lean();
                if (!recheck || recheck.isActive === false) {
                    return res.status(403).json({
                        success: false,
                        code: 'ACCOUNT_SUSPENDED',
                        error: 'الحساب غير متاح أو تم تعليقه.'
                    });
                }
                return res.status(409).json({
                    success: false,
                    error: 'تغيّرت حالة كلمة المرور بالتزامن مع طلبك. أعد المحاولة.'
                });
            }

            const token = signUserToken(updatedUser);

            await writeAuditLog(AuditLog, {
                req,
                actor: updatedUser,
                action: 'account.password_changed',
                target: updatedUser.email,
                status: 'success'
            });

            return res.json({
                success: true,
                message: 'تم تغيير كلمة المرور وإنهاء جميع الجلسات الأخرى بنجاح.',
                token,
                ...buildAccountPayload(updatedUser, { hasPassword: true, hasGoogle })
            });
        } catch (error) {
            console.error('❌ Change Password Error:', error.message);
            return res.status(500).json({ success: false, error: 'تعذر تغيير كلمة المرور.' });
        }
    }
);

// 6. إنشاء كلمة مرور لحساب Google فقط (تحويله إلى hybrid)
router.post(
    '/password/set',
    sensitiveLimiter,
    createZodValidator({ body: setPasswordSchema }),
    async (req, res) => {
        try {
            const { newPassword, confirmPassword } = req.validatedBody;

            const user = await User.findById(req.user.id).select('+password +googleId');
            if (!user || user.isActive === false) {
                return res.status(403).json({
                    success: false,
                    code: 'ACCOUNT_SUSPENDED',
                    error: 'الحساب غير متاح أو تم تعليقه.'
                });
            }

            if (user.password) {
                return res.status(400).json({
                    success: false,
                    error: 'هذا الحساب يمتلك كلمة مرور بالفعل. استخدم خيار تغيير كلمة المرور.'
                });
            }

            const checkNew = validateStrongPassword(newPassword, {
                role: user.role,
                email: user.email
            });
            if (!checkNew.ok) {
                return res.status(400).json({ success: false, error: checkNew.error });
            }

            if (confirmPassword !== undefined && confirmPassword !== newPassword) {
                return res.status(400).json({
                    success: false,
                    error: 'تأكيد كلمة المرور غير مطابق.'
                });
            }

            const hashedPassword = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
            const hasGoogle = Boolean(user.googleId);
            const nextProvider = hasGoogle ? 'hybrid' : 'local';

            const updatedUser = await User.findOneAndUpdate(
                {
                    _id: req.user.id,
                    isActive: { $ne: false },
                    $or: [
                        { password: null },
                        { password: '' },
                        { password: { $exists: false } }
                    ]
                },
                {
                    $set: {
                        password: hashedPassword,
                        authProvider: nextProvider,
                        passwordChangedAt: new Date(),
                        failedLoginAttempts: 0,
                        lockUntil: null
                    },
                    $inc: { tokenVersion: 1 }
                },
                { returnDocument: 'after' }
            );

            if (!updatedUser) {
                const recheck = await User.findById(req.user.id).select('isActive').lean();
                if (!recheck || recheck.isActive === false) {
                    return res.status(403).json({
                        success: false,
                        code: 'ACCOUNT_SUSPENDED',
                        error: 'الحساب غير متاح أو تم تعليقه.'
                    });
                }
                return res.status(400).json({
                    success: false,
                    error: 'هذا الحساب يمتلك كلمة مرور بالفعل. استخدم خيار تغيير كلمة المرور.'
                });
            }

            const token = signUserToken(updatedUser);

            await writeAuditLog(AuditLog, {
                req,
                actor: updatedUser,
                action: 'account.password_set',
                target: updatedUser.email,
                status: 'success',
                metadata: { authProvider: nextProvider }
            });

            return res.json({
                success: true,
                message:
                    nextProvider === 'hybrid'
                        ? 'تم إنشاء كلمة مرور بنجاح. يمكنك الآن الدخول عبر Google أو عبر البريد وكلمة المرور.'
                        : 'تم تعيين كلمة المرور بنجاح.',
                token,
                ...buildAccountPayload(updatedUser, { hasPassword: true, hasGoogle })
            });
        } catch (error) {
            console.error('❌ Set Password Error:', error.message);
            return res.status(500).json({ success: false, error: 'تعذر إنشاء كلمة المرور.' });
        }
    }
);

// 7. إنهاء جميع الجلسات الأخرى وإبقاء الجلسة الحالية نشطة
router.post('/sessions/revoke-others', sensitiveLimiter, async (req, res) => {
    try {
        const updatedUser = await User.findOneAndUpdate(
            { _id: req.user.id, isActive: { $ne: false } },
            { $inc: { tokenVersion: 1 } },
            { returnDocument: 'after' }
        ).select('+password +googleId');

        if (!updatedUser) {
            return res.status(403).json({
                success: false,
                code: 'ACCOUNT_SUSPENDED',
                error: 'الحساب غير متاح أو تم تعليقه.'
            });
        }

        const token = signUserToken(updatedUser);

        await writeAuditLog(AuditLog, {
            req,
            actor: updatedUser,
            action: 'account.sessions_revoked',
            target: updatedUser.email,
            status: 'success'
        });

        return res.json({
            success: true,
            message: 'تم إنهاء جميع الجلسات الأخرى بنجاح وإبقاء هذه الجلسة نشطة.',
            token,
            ...buildAccountPayload(updatedUser, {
                hasPassword: Boolean(updatedUser.password),
                hasGoogle: Boolean(updatedUser.googleId)
            })
        });
    } catch (error) {
        console.error('❌ Revoke Sessions Error:', error.message);
        return res.status(500).json({ success: false, error: 'تعذر إنهاء الجلسات الأخرى.' });
    }
});

module.exports = router;