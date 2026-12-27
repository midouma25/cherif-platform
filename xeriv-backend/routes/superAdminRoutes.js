const express = require('express');
const bcrypt = require('bcryptjs');
const { z } = require('zod');
const User = require('../models/User');
const Article = require('../models/Article');
const Deck = require('../models/Deck');
const System = require('../models/System');
const AuditLog = require('../models/AuditLog');
const { protect, superAdminOnly } = require('../middleware/authMiddleware');
const {
    sensitiveLimiter,
    validateStrongPassword,
    generateLicenseKey,
    createZodValidator,
    writeAuditLog
} = require('../middleware/securityMiddleware');

const router = express.Router();

const OBJECT_ID_RE = /^[a-fA-F0-9]{24}$/;
const BCRYPT_ROUNDS = 12;
const MAX_EXP = 10_000_000;
const LICENSE_EXP_BONUS = 500;
const MAX_KEY_RETRIES = 5;

const USER_PROJECTION =
    '-password -googleId -tokenVersion -failedLoginAttempts -lockUntil -courseProgress -readArticles -savedArticles -__v';

const isValidObjectId = (val) => OBJECT_ID_RE.test(String(val || '').trim());

const getAuditActor = async (req) => {
    const u = await User.findById(req.user.id).select('fullName email role').lean();
    return u || { id: req.user.id, fullName: 'Super Admin', role: 'superadmin' };
};

const countOtherActiveSuperAdmins = async (excludeUserId) =>
    User.countDocuments({
        _id: { $ne: excludeUserId },
        role: 'superadmin',
        isActive: { $ne: false }
    });

const normalizeDeckForAdmin = (doc) => {
    const obj = doc.toObject ? doc.toObject() : doc;
    const resolvedCourse =
        obj.course || (obj.blueprint?.version === '2.0-course' ? obj.blueprint : null);
    const modules = Array.isArray(resolvedCourse?.modules) ? resolvedCourse.modules : [];

    return {
        ...obj,
        _id: obj._id,
        contentType: 'deck',
        title:
            obj.articleTitle || obj.title || resolvedCourse?.hero?.title || obj.topic || 'كورس تطبيقي',
        articleTitle:
            obj.articleTitle || obj.title || resolvedCourse?.hero?.title || obj.topic || 'كورس تطبيقي',
        articleExcerpt:
            obj.articleExcerpt || obj.excerpt || resolvedCourse?.hero?.subtitle || obj.caption || '',
        course: resolvedCourse,
        courseMode: obj.courseMode || resolvedCourse?.courseMode || obj.archetype || 'build_track',
        modulesCount: obj.modulesCount || modules.length
    };
};

const overviewQuerySchema = z.object({
    page: z.coerce.number().int().min(1).max(10000).optional().default(1),
    limit: z.coerce.number().int().min(1).max(50).optional().default(50)
});

const roleSchema = z.object({
    role: z.enum(['client', 'admin', 'superadmin'], { error: 'رتبة غير صالحة.' })
});

const manageUserSchema = z
    .object({
        exp: z.coerce
            .number({ error: 'قيمة EXP غير صالحة.' })
            .int({ error: 'قيمة EXP يجب أن تكون عدداً صحيحاً.' })
            .min(0, { error: 'قيمة EXP لا يمكن أن تكون سالبة.' })
            .max(MAX_EXP, { error: `قيمة EXP لا تتجاوز ${MAX_EXP}.` })
            .optional(),
        companyName: z
            .string({ error: 'صيغة اسم الشركة غير صالحة.' })
            .trim()
            .max(120, { error: 'اسم الشركة لا يتجاوز 120 حرفاً.' })
            .optional(),
        newPassword: z.string().max(128).optional()
    })
    .refine(
        (d) =>
            d.exp !== undefined ||
            d.companyName !== undefined ||
            (d.newPassword && d.newPassword.length > 0),
        { error: 'لم يتم إرسال أي حقول صالحة للتعديل.' }
    );

const licenseSchema = z.object({
    systemName: z
        .string({ error: 'اسم النظام مطلوب.' })
        .trim()
        .min(2, { error: 'اسم النظام يجب أن يكون بين 2 و150 حرفاً.' })
        .max(150, { error: 'اسم النظام يجب أن يكون بين 2 و150 حرفاً.' })
});

router.use(protect, superAdminOnly);

router.get(
    '/overview',
    createZodValidator({ query: overviewQuerySchema }),
    async (req, res) => {
        try {
            const { page, limit } = req.validatedQuery;
            const skip = (page - 1) * limit;

            const [
                users,
                totalUsers,
                adminsCount,
                articles,
                totalArticles,
                crashCoursesCount,
                deckCollectionDocs,
                articleDecks,
                allDeckSlugsFromDeck,
                allDeckSlugsFromArticle,
                systems,
                totalSystems,
                licenseAgg,
                auditLogs
            ] = await Promise.all([
                User.find().select(USER_PROJECTION).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
                User.countDocuments(),
                User.countDocuments({ role: { $in: ['admin', 'superadmin'] } }),
                Article.find({ contentType: { $ne: 'deck' } })
                    .sort({ isFeatured: -1, createdAt: -1 })
                    .skip(skip)
                    .limit(limit)
                    .lean(),
                Article.countDocuments({ contentType: { $ne: 'deck' } }),
                Article.countDocuments({
                    contentType: { $ne: 'deck' },
                    $or: [
                        { contentType: 'crash_course' },
                        { studioType: { $in: ['business_saas', 'roadmap_steps'] } }
                    ]
                }),
                Deck.find().sort({ isFeatured: -1, createdAt: -1 }).skip(skip).limit(limit).lean(),
                Article.find({ contentType: 'deck' })
                    .sort({ isFeatured: -1, createdAt: -1 })
                    .skip(skip)
                    .limit(limit)
                    .lean(),
                Deck.find().select('_id slug').lean(),
                Article.find({ contentType: 'deck' }).select('_id slug').lean(),
                System.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
                System.countDocuments(),
                User.aggregate([
                    { $project: { count: { $size: { $ifNull: ['$licenses', []] } } } },
                    { $group: { _id: null, total: { $sum: '$count' } } }
                ]),
                AuditLog.find().sort({ createdAt: -1 }).limit(30).lean()
            ]);

            const uniqueDeckKeys = new Set();
            for (const d of [...allDeckSlugsFromDeck, ...allDeckSlugsFromArticle]) {
                uniqueDeckKeys.add(String(d.slug || '').trim().toLowerCase() || String(d._id));
            }

            const mergedDecksMap = new Map();
            for (const d of [...deckCollectionDocs, ...articleDecks]) {
                const normalized = normalizeDeckForAdmin(d);
                const key = String(normalized.slug || '').trim().toLowerCase() || String(normalized._id);
                if (!mergedDecksMap.has(key)) mergedDecksMap.set(key, normalized);
            }

            return res.json({
                success: true,
                stats: {
                    totalUsers,
                    adminsCount,
                    totalArticles,
                    totalCrashCourses: crashCoursesCount,
                    totalDecks: uniqueDeckKeys.size,
                    totalSystems,
                    totalLicenses: licenseAgg?.[0]?.total || 0
                },
                pagination: { page, limit },
                users,
                articles,
                decks: Array.from(mergedDecksMap.values()),
                systems,
                auditLogs
            });
        } catch (error) {
            console.error('❌ Overview Error:', error.message);
            return res.status(500).json({ success: false, error: 'فشل جلب بيانات القيادة المركزية.' });
        }
    }
);

router.patch('/articles/:id/feature', async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({ success: false, error: 'معرّف المحتوى غير صالح.' });
        }

        const article = await Article.findOne({ _id: req.params.id, contentType: { $ne: 'deck' } });
        if (!article) return res.status(404).json({ success: false, error: 'المحتوى غير موجود.' });

        const nextState = !article.isFeatured;
        article.isFeatured = nextState;
        await article.validate();
        if (nextState) {
            await Article.updateMany({ _id: { $ne: article._id }, contentType: { $ne: 'deck' } }, { $set: { isFeatured: false } });
        }
        await article.save();

        const actor = await getAuditActor(req);
        await writeAuditLog(AuditLog, {
            req,
            actor,
            action: nextState ? 'تثبيت محتوى في الصدارة' : 'إلغاء تثبيت محتوى',
            target: article.articleTitle,
            status: 'success',
            metadata: { articleId: req.params.id }
        });

        return res.json({ success: true, isFeatured: article.isFeatured });
    } catch (error) {
        console.error('❌ Feature article error:', error.message);
        return res.status(500).json({ success: false, error: 'فشل تحديث حالة التثبيت.' });
    }
});

router.patch('/decks/:id/feature', async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({ success: false, error: 'معرّف الكورس غير صالح.' });
        }

        let targetDoc = await Deck.findById(req.params.id);
        if (!targetDoc) {
            targetDoc = await Article.findOne({ _id: req.params.id, contentType: 'deck' });
        }
        if (!targetDoc) {
            return res.status(404).json({ success: false, error: 'الكورس أو الدليل البصري غير موجود.' });
        }

        const nextState = !targetDoc.isFeatured;
        targetDoc.isFeatured = nextState;
        await targetDoc.validate();
        if (nextState) {
            await Promise.all([
                Deck.updateMany({ _id: { $ne: targetDoc._id } }, { $set: { isFeatured: false } }),
                Article.updateMany({ _id: { $ne: targetDoc._id }, contentType: 'deck' }, { $set: { isFeatured: false } })
            ]);
        }

        await targetDoc.save();

        const actor = await getAuditActor(req);
        await writeAuditLog(AuditLog, {
            req,
            actor,
            action: nextState ? 'تثبيت كورس تطبيقي في الصدارة' : 'إلغاء تثبيت كورس تطبيقي',
            target: targetDoc.articleTitle || targetDoc.title || req.params.id,
            status: 'success',
            metadata: { deckId: req.params.id }
        });

        return res.json({ success: true, isFeatured: targetDoc.isFeatured });
    } catch (error) {
        console.error('❌ Feature deck error:', error.message);
        return res.status(500).json({ success: false, error: 'فشل تحديث حالة تثبيت الكورس التطبيقي.' });
    }
});

router.delete('/decks/:id', async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({ success: false, error: 'معرّف الكورس غير صالح.' });
        }

        let targetDoc = await Deck.findById(req.params.id);
        if (!targetDoc) {
            targetDoc = await Article.findOne({ _id: req.params.id, contentType: 'deck' });
        }
        if (!targetDoc) {
            return res.status(404).json({ success: false, error: 'الكورس التطبيقي غير موجود.' });
        }

        const deletedTitle = targetDoc.articleTitle || targetDoc.title || req.params.id;
        await targetDoc.deleteOne();

        const actor = await getAuditActor(req);
        await writeAuditLog(AuditLog, {
            req,
            actor,
            action: 'حذف كورس تطبيقي سيادياً',
            target: deletedTitle,
            status: 'success',
            metadata: { deckId: req.params.id }
        });

        return res.json({ success: true });
    } catch (error) {
        console.error('❌ Delete deck error:', error.message);
        return res.status(500).json({ success: false, error: 'فشل حذف الكورس التطبيقي.' });
    }
});

router.patch(
    '/users/:id/role',
    sensitiveLimiter,
    createZodValidator({ body: roleSchema }),
    async (req, res) => {
        try {
            if (!isValidObjectId(req.params.id)) {
                return res.status(400).json({ success: false, error: 'معرّف المستخدم غير صالح.' });
            }
            if (req.params.id === req.user.id) {
                return res.status(400).json({
                    success: false,
                    error: 'لا يمكنك خفض رتبة حسابك السيادي بنفسك.'
                });
            }

            const { role } = req.validatedBody;
            const target = await User.findById(req.params.id).select('role isActive email').lean();
            if (!target) {
                return res.status(404).json({ success: false, error: 'المستخدم غير موجود.' });
            }

            if (target.role === 'superadmin' && role !== 'superadmin') {
                const others = await countOtherActiveSuperAdmins(target._id);
                if (others === 0) {
                    return res.status(400).json({
                        success: false,
                        error: 'لا يمكن خفض رتبة آخر سوبر أدمن نشط في النظام.'
                    });
                }
            }

            const updated = await User.findByIdAndUpdate(
                req.params.id,
                { $set: { role }, $inc: { tokenVersion: 1 } },
                { returnDocument: 'after' }
            )
                .select(USER_PROJECTION)
                .lean();

            if (!updated) {
                return res.status(404).json({ success: false, error: 'المستخدم غير موجود.' });
            }

            const actor = await getAuditActor(req);
            await writeAuditLog(AuditLog, {
                req,
                actor,
                action: `تغيير رتبة إلى ${role}`,
                target: updated.email,
                status: 'success',
                metadata: { targetUserId: req.params.id, previousRole: target.role, nextRole: role }
            });

            return res.json({ success: true, user: updated });
        } catch (error) {
            console.error('❌ Role update error:', error.message);
            return res.status(500).json({ success: false, error: 'فشل تحديث الرتبة.' });
        }
    }
);

router.patch(
    '/users/:id/manage',
    sensitiveLimiter,
    createZodValidator({ body: manageUserSchema }),
    async (req, res) => {
        try {
            if (!isValidObjectId(req.params.id)) {
                return res.status(400).json({ success: false, error: 'معرّف المستخدم غير صالح.' });
            }

            const { exp, companyName, newPassword } = req.validatedBody;
            const targetUser = await User.findById(req.params.id).select('+googleId');
            if (!targetUser) {
                return res.status(404).json({ success: false, error: 'المستخدم غير موجود.' });
            }

            const setFields = {};
            const incFields = {};
            const changedFields = [];

            if (exp !== undefined) {
                setFields.exp = exp;
                changedFields.push('exp');
            }
            if (companyName !== undefined) {
                setFields.companyName = companyName;
                changedFields.push('companyName');
            }

            if (newPassword && newPassword.length > 0) {
                const passCheck = validateStrongPassword(newPassword, {
                    role: targetUser.role,
                    email: targetUser.email
                });
                if (!passCheck.ok) {
                    return res.status(400).json({ success: false, error: passCheck.error });
                }

                setFields.password = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
                setFields.passwordChangedAt = new Date();
                setFields.failedLoginAttempts = 0;
                setFields.lockUntil = null;
                incFields.tokenVersion = 1;
                if (targetUser.googleId && targetUser.authProvider !== 'hybrid') {
                    setFields.authProvider = 'hybrid';
                }
                changedFields.push('password_reset');
            }

            const updateOps = { $set: setFields };
            if (Object.keys(incFields).length > 0) updateOps.$inc = incFields;

            const updated = await User.findByIdAndUpdate(req.params.id, updateOps, { returnDocument: 'after' })
                .select('_id')
                .lean();
            if (!updated) {
                return res.status(404).json({ success: false, error: 'المستخدم غير موجود.' });
            }

            const actor = await getAuditActor(req);
            await writeAuditLog(AuditLog, {
                req,
                actor,
                action: 'تعديل سيادي لبيانات حساب',
                target: targetUser.email,
                status: 'success',
                metadata: { targetUserId: req.params.id, changedFields }
            });

            return res.json({ success: true });
        } catch (error) {
            console.error('❌ Manage user error:', error.message);
            return res.status(500).json({ success: false, error: 'تعذر تحديث بيانات المستخدم.' });
        }
    }
);

router.patch('/users/:id/status', sensitiveLimiter, async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({ success: false, error: 'معرّف المستخدم غير صالح.' });
        }
        if (req.params.id === req.user.id) {
            return res.status(400).json({ success: false, error: 'لا يمكنك تجميد حسابك الشخصي.' });
        }

        const user = await User.findById(req.params.id).select('role isActive email').lean();
        if (!user) return res.status(404).json({ success: false, error: 'المستخدم غير موجود.' });

        const nextActive = user.isActive === false;
        if (!nextActive && user.role === 'superadmin') {
            const others = await countOtherActiveSuperAdmins(user._id);
            if (others === 0) {
                return res.status(400).json({
                    success: false,
                    error: 'لا يمكن تجميد آخر سوبر أدمن نشط في النظام.'
                });
            }
        }

        const updateOps = { $set: { isActive: nextActive } };
        if (!nextActive) updateOps.$inc = { tokenVersion: 1 };

        const statusFilter = user.isActive === false ? { isActive: false } : { isActive: { $ne: false } };
        const updated = await User.findOneAndUpdate(
            { _id: req.params.id, ...statusFilter },
            updateOps,
            { returnDocument: 'after' }
        )
            .select('_id')
            .lean();

        if (!updated) {
            const stillExists = await User.exists({ _id: req.params.id });
            return res.status(stillExists ? 409 : 404).json({
                success: false,
                error: stillExists
                    ? 'تغيّرت حالة الحساب بالتزامن مع طلبك. أعد المحاولة.'
                    : 'المستخدم غير موجود.'
            });
        }

        const actor = await getAuditActor(req);
        await writeAuditLog(AuditLog, {
            req,
            actor,
            action: nextActive ? 'إعادة تفعيل حساب' : 'تجميد حساب',
            target: user.email,
            status: 'success',
            metadata: { targetUserId: req.params.id, isActive: nextActive }
        });

        return res.json({ success: true, isActive: nextActive });
    } catch (error) {
        console.error('❌ Status update error:', error.message);
        return res.status(500).json({ success: false, error: 'فشل تغيير حالة الحساب.' });
    }
});

router.delete('/users/:id', sensitiveLimiter, async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({ success: false, error: 'معرّف المستخدم غير صالح.' });
        }
        if (req.params.id === req.user.id) {
            return res.status(400).json({ success: false, error: 'لا يمكنك حذف حسابك السيادي.' });
        }

        const target = await User.findById(req.params.id).select('role email').lean();
        if (!target) {
            return res.status(404).json({ success: false, error: 'المستخدم غير موجود.' });
        }

        if (target.role === 'superadmin') {
            const others = await countOtherActiveSuperAdmins(target._id);
            if (others === 0) {
                return res.status(400).json({
                    success: false,
                    error: 'لا يمكن حذف آخر سوبر أدمن نشط في النظام.'
                });
            }
        }

        await User.findByIdAndDelete(req.params.id);

        const actor = await getAuditActor(req);
        await writeAuditLog(AuditLog, {
            req,
            actor,
            action: 'حذف حساب نهائياً',
            target: target.email,
            status: 'success',
            metadata: { targetUserId: req.params.id }
        });

        return res.json({ success: true });
    } catch (error) {
        console.error('❌ Delete user error:', error.message);
        return res.status(500).json({ success: false, error: 'فشل حذف الحساب.' });
    }
});

router.post(
    '/users/:id/licenses',
    sensitiveLimiter,
    createZodValidator({ body: licenseSchema }),
    async (req, res) => {
        try {
            if (!isValidObjectId(req.params.id)) {
                return res.status(400).json({ success: false, error: 'معرّف المستخدم غير صالح.' });
            }

            const { systemName } = req.validatedBody;
            let updatedUser = null;
            let issuedKey = '';

            for (let attempt = 0; attempt < MAX_KEY_RETRIES; attempt += 1) {
                const candidate = await User.findById(req.params.id).select('exp email').lean();
                if (!candidate) {
                    return res.status(404).json({ success: false, error: 'المستخدم غير موجود.' });
                }

                const currentExp = Number(candidate.exp || 0);
                const incBy = Math.max(0, Math.min(LICENSE_EXP_BONUS, MAX_EXP - currentExp));
                const licenseKey = generateLicenseKey();

                const updateOps = {
                    $push: {
                        licenses: {
                            systemName,
                            licenseKey,
                            status: 'active',
                            issuedAt: new Date()
                        }
                    }
                };
                if (incBy > 0) updateOps.$inc = { exp: incBy };

                try {
                    const result = await User.findOneAndUpdate(
                        {
                            _id: req.params.id,
                            $or: [
                                { exp: { $lte: MAX_EXP - incBy } },
                                { exp: { $exists: false } },
                                { exp: null }
                            ]
                        },
                        updateOps,
                        { returnDocument: 'after' }
                    )
                        .select('email')
                        .lean();

                    if (result) {
                        updatedUser = result;
                        issuedKey = licenseKey;
                        break;
                    }
                } catch (err) {
                    if (err?.code === 11000 && attempt < MAX_KEY_RETRIES - 1) continue;
                    throw err;
                }
            }

            if (!updatedUser) {
                return res.status(409).json({
                    success: false,
                    error: 'تعذر توليد مفتاح ترخيص فريد بعد عدة محاولات.'
                });
            }

            const actor = await getAuditActor(req);
            await writeAuditLog(AuditLog, {
                req,
                actor,
                action: `إصدار ترخيص (${systemName})`,
                target: updatedUser.email,
                status: 'success',
                metadata: { targetUserId: req.params.id }
            });

            return res.json({ success: true, licenseKey: issuedKey });
        } catch (error) {
            console.error('❌ Issue license error:', error.message);
            return res.status(500).json({ success: false, error: 'فشل إصدار الترخيص.' });
        }
    }
);

router.delete('/users/:userId/licenses/:licenseId', sensitiveLimiter, async (req, res) => {
    try {
        if (!isValidObjectId(req.params.userId) || !isValidObjectId(req.params.licenseId)) {
            return res.status(400).json({ success: false, error: 'معرّف المستخدم أو الترخيص غير صالح.' });
        }

        const updated = await User.findOneAndUpdate(
            { _id: req.params.userId, 'licenses._id': req.params.licenseId },
            { $pull: { licenses: { _id: req.params.licenseId } } },
            { returnDocument: 'after' }
        )
            .select('email')
            .lean();

        if (!updated) {
            const exists = await User.exists({ _id: req.params.userId });
            return res.status(404).json({
                success: false,
                error: exists ? 'الترخيص غير موجود.' : 'المستخدم غير موجود.'
            });
        }

        const actor = await getAuditActor(req);
        await writeAuditLog(AuditLog, {
            req,
            actor,
            action: 'سحب ترخيص برمجي',
            target: updated.email,
            status: 'success',
            metadata: { targetUserId: req.params.userId, licenseId: req.params.licenseId }
        });

        return res.json({ success: true });
    } catch (error) {
        console.error('❌ Revoke license error:', error.message);
        return res.status(500).json({ success: false, error: 'فشل سحب الترخيص.' });
    }
});

module.exports = router;