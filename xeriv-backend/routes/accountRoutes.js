const express = require('express');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const User = require('../models/User');
const { protect, signUserToken } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(protect);

const PASSWORD_MIN_LENGTH = 6;
const PASSWORD_MAX_LENGTH = 128;
const FULL_NAME_MIN = 2;
const FULL_NAME_MAX = 100;
const COMPANY_NAME_MAX = 120;
const AVATAR_MAX_BYTES = 3 * 1024 * 1024; // 3MB

const AVATAR_DIR = path.join(__dirname, '..', 'uploads', 'avatars');
fs.mkdirSync(AVATAR_DIR, { recursive: true });

const ALLOWED_MIME_EXT = {
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp'
};

const avatarStorage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, AVATAR_DIR),
    filename: (_req, file, cb) => {
        const ext = ALLOWED_MIME_EXT[file.mimetype] || '.jpg';
        const token = crypto.randomBytes(8).toString('hex');
        cb(null, `avatar_${Date.now()}_${token}${ext}`);
    }
});

const avatarUpload = multer({
    storage: avatarStorage,
    limits: { fileSize: AVATAR_MAX_BYTES, files: 1 },
    fileFilter: (_req, file, cb) => {
        if (!ALLOWED_MIME_EXT[file.mimetype]) {
            return cb(new Error('صيغة الصورة غير مدعومة. المسموح به فقط: JPG أو PNG أو WebP.'));
        }
        cb(null, true);
    }
});

const handleAvatarUpload = (req, res, next) => {
    avatarUpload.single('avatar')(req, res, (err) => {
        if (!err) return next();
        if (err instanceof multer.MulterError) {
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.status(400).json({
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

// فحص البصمة الثنائية للصورة لمنع رفع ملفات مموّهة
const isValidImageMagicBytes = (filePath) => {
    let fd = null;
    try {
        fd = fs.openSync(filePath, 'r');
        const buf = Buffer.alloc(12);
        const bytesRead = fs.readSync(fd, buf, 0, 12, 0);
        if (bytesRead < 12) return false;

        const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
        const isPng =
            buf[0] === 0x89 &&
            buf[1] === 0x50 &&
            buf[2] === 0x4e &&
            buf[3] === 0x47 &&
            buf[4] === 0x0d &&
            buf[5] === 0x0a &&
            buf[6] === 0x1a &&
            buf[7] === 0x0a;
        const isWebp =
            buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
            buf.subarray(8, 12).toString('ascii') === 'WEBP';

        return isJpeg || isPng || isWebp;
    } catch {
        return false;
    } finally {
        if (fd !== null) {
            try {
                fs.closeSync(fd);
            } catch {
                // تجاهل خطأ الإغلاق
            }
        }
    }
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
    let pathname = avatarUrl;
    try {
        pathname = new URL(avatarUrl).pathname;
    } catch {
        // قد يكون مساراً نسبياً
    }

    if (!pathname.startsWith('/uploads/avatars/')) return;
    const fileName = path.basename(pathname);
    if (!/^avatar_[a-zA-Z0-9_-]+\.(jpg|png|webp)$/.test(fileName)) return;

    const resolvedDir = path.resolve(AVATAR_DIR);
    const targetPath = path.resolve(resolvedDir, fileName);
    if (!targetPath.startsWith(resolvedDir + path.sep)) return;

    await safeUnlink(targetPath);
};

const buildBaseUrl = (req) => {
    const forwardedProto = req.headers['x-forwarded-proto'];
    const protocol = forwardedProto
        ? String(forwardedProto).split(',')[0].trim()
        : req.protocol || 'http';
    return `${protocol}://${req.get('host')}`;
};

const validateNewPassword = (value) => {
    if (typeof value !== 'string') {
        return { ok: false, error: 'صيغة كلمة المرور غير صالحة.' };
    }
    if (!value.trim()) {
        return { ok: false, error: 'كلمة المرور لا يمكن أن تتكون من مسافات فقط.' };
    }
    if (value.length < PASSWORD_MIN_LENGTH) {
        return {
            ok: false,
            error: `يجب أن تتكون كلمة المرور من ${PASSWORD_MIN_LENGTH} أحرف على الأقل.`
        };
    }
    if (value.length > PASSWORD_MAX_LENGTH) {
        return {
            ok: false,
            error: `يجب ألا تتجاوز كلمة المرور ${PASSWORD_MAX_LENGTH} حرفاً.`
        };
    }
    return { ok: true, value };
};

const buildAccountPayload = (userDoc) => {
    const raw = userDoc.toObject ? userDoc.toObject() : { ...userDoc };
    const hasPassword = Boolean(raw.password);
    const hasGoogle = Boolean(raw.googleId);
    const tokenVersion = Number.isInteger(raw.tokenVersion) ? raw.tokenVersion : 0;
    delete raw.password;

    return {
        user: {
            ...raw,
            hasPassword,
            hasGoogle,
            tokenVersion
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
        const user = await User.findById(req.user.id);
        if (!user || user.isActive === false) {
            return res.status(403).json({
                success: false,
                error: 'الحساب غير متاح أو تم تعليقه من قبل الإدارة.'
            });
        }

        res.json({
            success: true,
            ...buildAccountPayload(user)
        });
    } catch (error) {
        console.error('❌ Account Fetch Error:', error.message);
        res.status(500).json({ success: false, error: 'تعذر جلب إعدادات الحساب.' });
    }
});

// 2. تحديث الاسم الكامل واسم الشركة فقط
router.patch('/profile', async (req, res) => {
    try {
        const updates = {};

        if (Object.prototype.hasOwnProperty.call(req.body || {}, 'fullName')) {
            if (typeof req.body.fullName !== 'string') {
                return res.status(400).json({ success: false, error: 'صيغة الاسم الكامل غير صالحة.' });
            }
            const cleanName = req.body.fullName.trim();
            if (cleanName.length < FULL_NAME_MIN || cleanName.length > FULL_NAME_MAX) {
                return res.status(400).json({
                    success: false,
                    error: `يجب أن يكون الاسم الكامل بين ${FULL_NAME_MIN} و${FULL_NAME_MAX} حرف.`
                });
            }
            updates.fullName = cleanName;
        }

        if (Object.prototype.hasOwnProperty.call(req.body || {}, 'companyName')) {
            if (typeof req.body.companyName !== 'string') {
                return res.status(400).json({ success: false, error: 'صيغة اسم الشركة غير صالحة.' });
            }
            const cleanCompany = req.body.companyName.trim();
            if (cleanCompany.length > COMPANY_NAME_MAX) {
                return res.status(400).json({
                    success: false,
                    error: `يجب ألا يتجاوز اسم الشركة ${COMPANY_NAME_MAX} حرفاً.`
                });
            }
            updates.companyName = cleanCompany;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                error: 'لم يتم إرسال أي حقول صالحة للتحديث.'
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            { $set: updates },
            { returnDocument: 'after', runValidators: true }
        );

        if (!updatedUser) {
            return res.status(404).json({ success: false, error: 'الحساب غير موجود.' });
        }

        res.json({
            success: true,
            message: 'تم حفظ بيانات الملف الشخصي بنجاح.',
            ...buildAccountPayload(updatedUser)
        });
    } catch (error) {
        console.error('❌ Update Profile Error:', error.message);
        res.status(500).json({ success: false, error: 'تعذر تحديث بيانات الملف الشخصي.' });
    }
});

// 3. رفع / استبدال الصورة الشخصية
router.post('/avatar', handleAvatarUpload, async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, error: 'يرجى اختيار صورة لرفعها.' });
    }

    if (!isValidImageMagicBytes(req.file.path)) {
        await safeUnlink(req.file.path);
        return res.status(400).json({
            success: false,
            error: 'الملف المرفوع ليس صورة صالحة (JPG / PNG / WebP).'
        });
    }

    try {
        const existingUser = await User.findById(req.user.id).select('avatar isActive');
        if (!existingUser || existingUser.isActive === false) {
            await safeUnlink(req.file.path);
            return res.status(403).json({
                success: false,
                error: 'الحساب غير متاح أو تم تعليقه.'
            });
        }

        const previousAvatar = existingUser.avatar;
        const avatarUrl = `${buildBaseUrl(req)}/uploads/avatars/${req.file.filename}`;

        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            { $set: { avatar: avatarUrl } },
            { returnDocument: 'after' }
        );

        if (!updatedUser) {
            await safeUnlink(req.file.path);
            return res.status(404).json({ success: false, error: 'الحساب غير موجود.' });
        }

        if (previousAvatar && previousAvatar !== avatarUrl) {
            await safeRemoveLocalAvatar(previousAvatar);
        }

        res.json({
            success: true,
            message: 'تم تحديث الصورة الشخصية بنجاح.',
            avatar: avatarUrl,
            ...buildAccountPayload(updatedUser)
        });
    } catch (error) {
        await safeUnlink(req.file.path);
        console.error('❌ Avatar Upload Error:', error.message);
        res.status(500).json({ success: false, error: 'تعذر حفظ الصورة الشخصية.' });
    }
});

// 4. إزالة الصورة الشخصية
router.delete('/avatar', async (req, res) => {
    try {
        const existingUser = await User.findById(req.user.id).select('avatar');
        if (!existingUser) {
            return res.status(404).json({ success: false, error: 'الحساب غير موجود.' });
        }

        const previousAvatar = existingUser.avatar;
        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            { $set: { avatar: '' } },
            { returnDocument: 'after' }
        );

        if (previousAvatar) {
            await safeRemoveLocalAvatar(previousAvatar);
        }

        res.json({
            success: true,
            message: 'تمت إزالة الصورة الشخصية.',
            avatar: '',
            ...buildAccountPayload(updatedUser)
        });
    } catch (error) {
        console.error('❌ Avatar Delete Error:', error.message);
        res.status(500).json({ success: false, error: 'تعذر إزالة الصورة الشخصية.' });
    }
});

// 5. تغيير كلمة المرور (للحسابات local أو hybrid)
router.post('/password/change', async (req, res) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body || {};

        const user = await User.findById(req.user.id);
        if (!user || user.isActive === false) {
            return res.status(403).json({ success: false, error: 'الحساب غير متاح أو تم تعليقه.' });
        }

        if (!user.password) {
            return res.status(400).json({
                success: false,
                error: 'هذا الحساب مرتبط بـ Google ولا يملك كلمة مرور محلية بعد. استخدم خيار إنشاء كلمة مرور.'
            });
        }

        if (typeof currentPassword !== 'string' || !currentPassword) {
            return res.status(400).json({
                success: false,
                error: 'يرجى إدخال كلمة المرور الحالية.'
            });
        }

        const checkNew = validateNewPassword(newPassword);
        if (!checkNew.ok) {
            return res.status(400).json({ success: false, error: checkNew.error });
        }

        if (confirmPassword !== undefined && confirmPassword !== newPassword) {
            return res.status(400).json({
                success: false,
                error: 'تأكيد كلمة المرور غير مطابق لكلمة المرور الجديدة.'
            });
        }

        // نستخدم 400 وليس 401 حتى لا تظن الواجهة أن الجلسة انتهت وتُخرج المستخدم
        const isCurrentValid = await bcrypt.compare(currentPassword, user.password);
        if (!isCurrentValid) {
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

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        const setFields = {
            password: hashedPassword,
            passwordChangedAt: new Date()
        };
        if (user.googleId && user.authProvider !== 'hybrid') {
            setFields.authProvider = 'hybrid';
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            {
                $set: setFields,
                $inc: { tokenVersion: 1 }
            },
            { returnDocument: 'after' }
        );

        const token = signUserToken(updatedUser);

        res.json({
            success: true,
            message: 'تم تغيير كلمة المرور وإنهاء جميع الجلسات الأخرى بنجاح.',
            token,
            ...buildAccountPayload(updatedUser)
        });
    } catch (error) {
        console.error('❌ Change Password Error:', error.message);
        res.status(500).json({ success: false, error: 'تعذر تغيير كلمة المرور.' });
    }
});

// 6. إنشاء كلمة مرور لحساب Google فقط (تحويله إلى hybrid)
router.post('/password/set', async (req, res) => {
    try {
        const { newPassword, confirmPassword } = req.body || {};

        const user = await User.findById(req.user.id);
        if (!user || user.isActive === false) {
            return res.status(403).json({ success: false, error: 'الحساب غير متاح أو تم تعليقه.' });
        }

        if (user.password) {
            return res.status(400).json({
                success: false,
                error: 'هذا الحساب يمتلك كلمة مرور بالفعل. استخدم خيار تغيير كلمة المرور.'
            });
        }

        const checkNew = validateNewPassword(newPassword);
        if (!checkNew.ok) {
            return res.status(400).json({ success: false, error: checkNew.error });
        }

        if (confirmPassword !== undefined && confirmPassword !== newPassword) {
            return res.status(400).json({
                success: false,
                error: 'تأكيد كلمة المرور غير مطابق.'
            });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);
        const nextProvider = user.googleId ? 'hybrid' : 'local';

        const updatedUser = await User.findOneAndUpdate(
            {
                _id: req.user.id,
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
                    passwordChangedAt: new Date()
                },
                $inc: { tokenVersion: 1 }
            },
            { returnDocument: 'after' }
        );

        if (!updatedUser) {
            return res.status(400).json({
                success: false,
                error: 'هذا الحساب يمتلك كلمة مرور بالفعل. استخدم خيار تغيير كلمة المرور.'
            });
        }

        const token = signUserToken(updatedUser);

        res.json({
            success: true,
            message:
                nextProvider === 'hybrid'
                    ? 'تم إنشاء كلمة مرور بنجاح. يمكنك الآن الدخول عبر Google أو عبر البريد وكلمة المرور.'
                    : 'تم تعيين كلمة المرور بنجاح.',
            token,
            ...buildAccountPayload(updatedUser)
        });
    } catch (error) {
        console.error('❌ Set Password Error:', error.message);
        res.status(500).json({ success: false, error: 'تعذر إنشاء كلمة المرور.' });
    }
});

// 7. إنهاء جميع الجلسات الأخرى وإبقاء الجلسة الحالية نشطة
router.post('/sessions/revoke-others', async (req, res) => {
    try {
        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            { $inc: { tokenVersion: 1 } },
            { returnDocument: 'after' }
        );

        if (!updatedUser || updatedUser.isActive === false) {
            return res.status(403).json({ success: false, error: 'الحساب غير متاح أو تم تعليقه.' });
        }

        const token = signUserToken(updatedUser);

        res.json({
            success: true,
            message: 'تم إنهاء جميع الجلسات الأخرى بنجاح وإبقاء هذه الجلسة نشطة.',
            token,
            ...buildAccountPayload(updatedUser)
        });
    } catch (error) {
        console.error('❌ Revoke Sessions Error:', error.message);
        res.status(500).json({ success: false, error: 'تعذر إنهاء الجلسات الأخرى.' });
    }
});

module.exports = router;