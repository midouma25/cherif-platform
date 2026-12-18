const express = require('express');
const bcrypt = require('bcryptjs');
const axios = require('axios');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const { protect, signUserToken } = require('../middleware/authMiddleware');

const router = express.Router();
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const PASSWORD_MIN_LENGTH = 6;
const PASSWORD_MAX_LENGTH = 128;

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const formatUserResponse = (userDoc, { hasPassword, hasGoogle } = {}) => {
    if (!userDoc) return null;
    const raw = userDoc.toObject ? userDoc.toObject() : { ...userDoc };
    const resolvedHasPassword =
        typeof hasPassword === 'boolean' ? hasPassword : Boolean(raw.password);
    const resolvedHasGoogle =
        typeof hasGoogle === 'boolean' ? hasGoogle : Boolean(raw.googleId);
    delete raw.password;
    return {
        ...raw,
        hasPassword: resolvedHasPassword,
        hasGoogle: resolvedHasGoogle
    };
};

router.post('/register', async (req, res) => {
    try {
        const { fullName, email, password, companyName } = req.body;
        const cleanName = String(fullName || '').trim();
        const normalizedEmail = String(email || '').trim().toLowerCase();
        const cleanCompany = String(companyName || '').trim().slice(0, 120);

        if (!cleanName || !normalizedEmail || typeof password !== 'string' || !password.trim()) {
            return res.status(400).json({ success: false, error: 'يرجى ملء جميع الحقول المطلوبة.' });
        }

        if (cleanName.length < 2 || cleanName.length > 100) {
            return res.status(400).json({
                success: false,
                error: 'الاسم الكامل يجب أن يكون بين 2 و100 حرف.'
            });
        }

        if (password.length < PASSWORD_MIN_LENGTH || password.length > PASSWORD_MAX_LENGTH) {
            return res.status(400).json({
                success: false,
                error: `يجب أن تتكون كلمة المرور من ${PASSWORD_MIN_LENGTH} إلى ${PASSWORD_MAX_LENGTH} حرفاً.`
            });
        }

        const existingUser = await User.findOne({
            email: { $regex: new RegExp(`^${escapeRegex(normalizedEmail)}$`, 'i') }
        });
        if (existingUser) {
            return res.status(400).json({ success: false, error: 'هذا البريد الإلكتروني مسجل مسبقاً.' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            fullName: cleanName,
            email: normalizedEmail,
            password: hashedPassword,
            authProvider: 'local',
            companyName: cleanCompany,
            role: 'client',
            isActive: true,
            exp: 100,
            tokenVersion: 0
        });

        const token = signUserToken(user);
        const userSafe = await User.findById(user._id).select('-password');
        res.status(201).json({
            success: true,
            token,
            user: formatUserResponse(userSafe, { hasPassword: true, hasGoogle: false })
        });
    } catch (error) {
        if (error && error.code === 11000) {
            return res.status(400).json({ success: false, error: 'هذا البريد الإلكتروني مسجل مسبقاً.' });
        }
        console.error('❌ Register Error:', error.message);
        res.status(500).json({ success: false, error: 'حدث خطأ أثناء إنشاء الحساب.' });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const normalizedEmail = String(email || '').trim().toLowerCase();

        if (!normalizedEmail || typeof password !== 'string' || !password) {
            return res.status(400).json({ success: false, error: 'يرجى إدخال البريد الإلكتروني وكلمة المرور.' });
        }

        const user = await User.findOne({
            email: { $regex: new RegExp(`^${escapeRegex(normalizedEmail)}$`, 'i') }
        });
        if (!user) {
            return res.status(401).json({ success: false, error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' });
        }

        if (!user.password && user.googleId) {
            return res.status(400).json({
                success: false,
                error: 'هذا الحساب مرتبط بـ Google. يرجى تسجيل الدخول عبر زر المتابعة باستخدام Google.'
            });
        }

        if (!user.password) {
            return res.status(401).json({ success: false, error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' });
        }

        if (user.isActive === false) {
            return res.status(403).json({ success: false, error: 'تم تعليق هذا الحساب من قبل الإدارة.' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' });
        }

        const token = signUserToken(user);
        let userSafe = await User.findById(user._id).select('-password');
        try {
            userSafe = await User.findById(user._id).select('-password').populate('savedArticles');
        } catch {
            // تجاوز خطأ populate إذا كان الحساب يشير إلى مقال محذوف
        }

        res.json({
            success: true,
            token,
            user: formatUserResponse(userSafe, {
                hasPassword: Boolean(user.password),
                hasGoogle: Boolean(user.googleId)
            })
        });
    } catch (error) {
        console.error('❌ Login Error:', error.message);
        res.status(500).json({ success: false, error: 'حدث خطأ أثناء تسجيل الدخول.' });
    }
});

router.post('/google', async (req, res) => {
    try {
        const { credential } = req.body;

        if (!process.env.GOOGLE_CLIENT_ID) {
            return res.status(500).json({
                success: false,
                error: 'إعدادات Google OAuth غير مكتملة على الخادم (GOOGLE_CLIENT_ID مفقود).'
            });
        }

        if (!credential) {
            return res.status(400).json({ success: false, error: 'رمز مصادقة Google مفقود.' });
        }

        let payload;
        try {
            const isJwt = String(credential).split('.').length === 3;
            if (isJwt) {
                const ticket = await googleClient.verifyIdToken({
                    idToken: credential,
                    audience: process.env.GOOGLE_CLIENT_ID
                });
                payload = ticket.getPayload();
            } else {
                const userInfoRes = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
                    headers: { Authorization: `Bearer ${credential}` }
                });
                payload = userInfoRes.data;
            }
        } catch (verifyErr) {
            console.error('❌ Google Token Verify Error:', verifyErr.message);
            return res.status(401).json({
                success: false,
                error: 'فشل التحقق من رمز Google. تأكد من تطابق Client ID وصلاحية الجلسة.'
            });
        }

        if (!payload || !payload.email || payload.email_verified === false) {
            return res.status(401).json({ success: false, error: 'تعذر التحقق من بريد Google الإلكتروني.' });
        }

        const { sub: googleId, email, name, picture } = payload;
        const normalizedEmail = String(email).trim().toLowerCase();

        let user = await User.findOne({
            $or: [
                { googleId },
                { email: { $regex: new RegExp(`^${escapeRegex(normalizedEmail)}$`, 'i') } }
            ]
        });

        if (user) {
            if (user.isActive === false) {
                return res.status(403).json({ success: false, error: 'تم تعليق هذا الحساب من قبل الإدارة.' });
            }

            const updates = {};
            if (!user.googleId) updates.googleId = googleId;
            if (picture && !user.avatar) updates.avatar = picture;
            if (user.password && (!user.authProvider || user.authProvider === 'local')) {
                updates.authProvider = 'hybrid';
            }
            if (!user.role) updates.role = 'client';
            if (!user.fullName || !String(user.fullName).trim()) {
                updates.fullName =
                    (user.get('name') && String(user.get('name')).trim()) ||
                    (name && name.trim()) ||
                    normalizedEmail.split('@')[0];
            }

            if (Object.keys(updates).length > 0) {
                user = await User.findByIdAndUpdate(
                    user._id,
                    { $set: updates },
                    { returnDocument: 'after' }
                );
            }
        } else {
            user = await User.create({
                fullName: (name && name.trim()) || normalizedEmail.split('@')[0],
                email: normalizedEmail,
                googleId,
                avatar: picture || '',
                authProvider: 'google',
                role: 'client',
                isActive: true,
                exp: 100,
                tokenVersion: 0
            });
        }

        const token = signUserToken(user);
        let userSafe = await User.findById(user._id).select('-password');
        try {
            userSafe = await User.findById(user._id).select('-password').populate('savedArticles');
        } catch {
            // تجاوز خطأ populate إذا كان الحساب القديم يشير إلى مقال محذوف
        }

        res.json({
            success: true,
            token,
            user: formatUserResponse(userSafe, {
                hasPassword: Boolean(user.password),
                hasGoogle: Boolean(user.googleId)
            })
        });
    } catch (error) {
        console.error('❌ Google Auth DB Error:', error.message);
        res.status(500).json({
            success: false,
            error: `حدث خطأ أثناء ربط الحساب: ${error.message}`
        });
    }
});

router.get('/me', protect, async (req, res) => {
    try {
        let user = await User.findById(req.user.id);
        if (!user || user.isActive === false) {
            return res.status(403).json({ success: false, error: 'الحساب غير متاح أو تم تعليقه.' });
        }

        const hasPassword = Boolean(user.password);
        const hasGoogle = Boolean(user.googleId);

        try {
            user = await User.findById(req.user.id).select('-password').populate('savedArticles');
        } catch {
            user = await User.findById(req.user.id).select('-password');
        }

        res.json({
            success: true,
            user: formatUserResponse(user, { hasPassword, hasGoogle })
        });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب بيانات الحساب.' });
    }
});

module.exports = router;