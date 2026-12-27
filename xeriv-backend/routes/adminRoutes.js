const express = require('express');
const { z } = require('zod');
const User = require('../models/User');
const Article = require('../models/Article');
const Deck = require('../models/Deck');
const AuditLog = require('../models/AuditLog');
const { protect, adminOnly, superAdminOnly } = require('../middleware/authMiddleware');
const {
    sensitiveLimiter,
    generateLicenseKey,
    createZodValidator,
    writeAuditLog
} = require('../middleware/securityMiddleware');

const router = express.Router();

const OBJECT_ID_RE = /^[a-fA-F0-9]{24}$/;
const MAX_EXP = 10_000_000;
const LICENSE_EXP_BONUS = 500;
const MAX_KEY_RETRIES = 5;

const isValidObjectId = (val) => OBJECT_ID_RE.test(String(val || '').trim());
const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const USER_PUBLIC_PROJECTION =
    '-password -googleId -tokenVersion -failedLoginAttempts -lockUntil -courseProgress -readArticles -savedArticles -__v';

const getAuditActor = async (req) => {
    const u = await User.findById(req.user.id).select('fullName email role').lean();
    return u || { id: req.user.id, fullName: 'Admin', role: req.user.role };
};

const listUsersQuerySchema = z.object({
    page: z.coerce.number().int().min(1).max(10000).optional().default(1),
    limit: z.coerce.number().int().min(1).max(50).optional().default(20),
    q: z.string().trim().max(100).optional().default('')
});

const roleSchema = z.object({
    role: z.enum(['client', 'admin'], { error: 'صلاحية غير صالحة.' })
});

const licenseSchema = z.object({
    systemName: z
        .string({ error: 'اسم النظام مطلوب.' })
        .trim()
        .min(2, { error: 'اسم النظام يجب أن يكون بين 2 و150 حرفاً.' })
        .max(150, { error: 'اسم النظام يجب أن يكون بين 2 و150 حرفاً.' })
});

router.use(protect, adminOnly);

router.get('/stats', async (_req, res) => {
    try {
        const [
            totalUsers,
            totalAdmins,
            totalSuperAdmins,
            totalArticles,
            deckDocs,
            articleDeckDocs,
            licenseAgg
        ] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ role: 'admin' }),
            User.countDocuments({ role: 'superadmin' }),
            Article.countDocuments({ contentType: { $ne: 'deck' } }),
            Deck.find().select('_id slug').lean(),
            Article.find({ contentType: 'deck' }).select('_id slug').lean(),
            User.aggregate([
                { $project: { count: { $size: { $ifNull: ['$licenses', []] } } } },
                { $group: { _id: null, total: { $sum: '$count' } } }
            ])
        ]);

        const uniqueDecks = new Set();
        for (const d of [...deckDocs, ...articleDeckDocs]) {
            uniqueDecks.add(String(d.slug || '').trim().toLowerCase() || String(d._id));
        }

        return res.json({
            success: true,
            stats: {
                totalUsers,
                totalAdmins,
                totalSuperAdmins,
                totalArticles,
                totalDecks: uniqueDecks.size,
                totalLicenses: licenseAgg?.[0]?.total || 0
            }
        });
    } catch (error) {
        console.error('❌ Admin stats error:', error.message);
        return res.status(500).json({ success: false, error: 'تعذر جلب الإحصائيات.' });
    }
});

router.get(
    '/users',
    createZodValidator({ query: listUsersQuerySchema }),
    async (req, res) => {
        try {
            const { page, limit, q } = req.validatedQuery;
            const filter = {};
            if (q) {
                const safeRegex = new RegExp(escapeRegex(q), 'i');
                filter.$or = [
                    { fullName: safeRegex },
                    { email: safeRegex },
                    { companyName: safeRegex }
                ];
            }

            const [users, total] = await Promise.all([
                User.find(filter)
                    .select(USER_PUBLIC_PROJECTION)
                    .sort({ createdAt: -1 })
                    .skip((page - 1) * limit)
                    .limit(limit)
                    .lean(),
                User.countDocuments(filter)
            ]);

            return res.json({
                success: true,
                users,
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.max(1, Math.ceil(total / limit))
                }
            });
        } catch (error) {
            console.error('❌ Admin list users error:', error.message);
            return res.status(500).json({ success: false, error: 'تعذر جلب قائمة المستخدمين.' });
        }
    }
);

router.patch(
    '/users/:id/role',
    superAdminOnly,
    sensitiveLimiter,
    createZodValidator({ body: roleSchema }),
    async (req, res) => {
        try {
            if (!isValidObjectId(req.params.id)) {
                return res.status(400).json({ success: false, error: 'معرّف المستخدم غير صالح.' });
            }
            if (req.params.id === req.user.id) {
                return res.status(400).json({ success: false, error: 'لا يمكنك تعديل رتبة حسابك بنفسك.' });
            }

            const { role } = req.validatedBody;
            const target = await User.findById(req.params.id).select('role email').lean();
            if (!target) {
                return res.status(404).json({ success: false, error: 'المستخدم غير موجود.' });
            }
            if (target.role === 'superadmin') {
                return res.status(403).json({
                    success: false,
                    error: 'تعديل رتبة السوبر أدمن متاح فقط عبر لوحة القيادة المركزية.'
                });
            }

            const user = await User.findOneAndUpdate(
                { _id: req.params.id, role: { $ne: 'superadmin' } },
                { $set: { role }, $inc: { tokenVersion: 1 } },
                { returnDocument: 'after' }
            )
                .select(USER_PUBLIC_PROJECTION)
                .lean();

            if (!user) {
                const stillExists = await User.exists({ _id: req.params.id });
                return res.status(stillExists ? 403 : 404).json({
                    success: false,
                    error: stillExists
                        ? 'تعديل رتبة السوبر أدمن متاح فقط عبر لوحة القيادة المركزية.'
                        : 'المستخدم غير موجود.'
                });
            }

            const actor = await getAuditActor(req);
            await writeAuditLog(AuditLog, {
                req,
                actor,
                action: `تغيير رتبة إلى ${role}`,
                target: target.email,
                status: 'success',
                metadata: { targetUserId: req.params.id, previousRole: target.role, nextRole: role }
            });

            return res.json({ success: true, user });
        } catch (error) {
            console.error('❌ Admin role update error:', error.message);
            return res.status(500).json({ success: false, error: 'فشل تحديث الصلاحية.' });
        }
    }
);

router.post(
    '/users/:id/licenses',
    sensitiveLimiter,
    createZodValidator({ body: licenseSchema }),
    async (req, res) => {
        try {
            if (!isValidObjectId(req.params.id)) {
                return res.status(400).json({ success: false, error: 'معرّف العميل غير صالح.' });
            }

            const { systemName } = req.validatedBody;
            let updatedUser = null;
            let issuedKey = '';

            for (let attempt = 0; attempt < MAX_KEY_RETRIES; attempt += 1) {
                const candidate = await User.findById(req.params.id).select('isActive exp').lean();
                if (!candidate) {
                    return res.status(404).json({ success: false, error: 'العميل غير موجود.' });
                }
                if (candidate.isActive === false) {
                    return res.status(403).json({
                        success: false,
                        error: 'لا يمكن إصدار ترخيص لحساب معلّق.'
                    });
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
                            isActive: { $ne: false },
                            $or: [
                                { exp: { $lte: MAX_EXP - incBy } },
                                { exp: { $exists: false } },
                                { exp: null }
                            ]
                        },
                        updateOps,
                        { returnDocument: 'after' }
                    )
                        .select(USER_PUBLIC_PROJECTION)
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
                    error: 'تعذر توليد مفتاح ترخيص فريد بعد عدة محاولات. أعد المحاولة.'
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

            return res.json({ success: true, user: updatedUser, licenseKey: issuedKey });
        } catch (error) {
            console.error('❌ Admin license issue error:', error.message);
            return res.status(500).json({ success: false, error: 'فشل إصدار الترخيص.' });
        }
    }
);

router.delete('/articles/:id', async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({ success: false, error: 'معرّف المحتوى غير صالح.' });
        }

        const article = await Article.findById(req.params.id);
        if (!article) {
            return res.status(404).json({ success: false, error: 'المحتوى غير موجود.' });
        }

        const isOwner = article.author && String(article.author) === String(req.user.id);
        if (!isOwner && req.user.role !== 'superadmin') {
            const actor = await getAuditActor(req);
            await writeAuditLog(AuditLog, {
                req,
                actor,
                action: 'محاولة حذف محتوى غير مملوك (Admin)',
                target: article.articleTitle,
                status: 'denied',
                metadata: { articleId: req.params.id }
            });
            return res.status(403).json({
                success: false,
                error: 'لا تملك صلاحية حذف محتوى لم تقم بنشره.'
            });
        }

        const title = article.articleTitle;
        await article.deleteOne();

        const actor = await getAuditActor(req);
        await writeAuditLog(AuditLog, {
            req,
            actor,
            action: 'حذف محتوى (Admin)',
            target: title,
            status: 'success',
            metadata: { articleId: req.params.id }
        });

        return res.json({ success: true });
    } catch (error) {
        console.error('❌ Admin delete article error:', error.message);
        return res.status(500).json({ success: false, error: 'تعذر حذف المحتوى.' });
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

        const isOwner = targetDoc.author && String(targetDoc.author) === String(req.user.id);
        if (!isOwner && req.user.role !== 'superadmin') {
            const actor = await getAuditActor(req);
            await writeAuditLog(AuditLog, {
                req,
                actor,
                action: 'محاولة حذف كورس غير مملوك (Admin)',
                target: targetDoc.articleTitle || targetDoc.title || req.params.id,
                status: 'denied',
                metadata: { deckId: req.params.id }
            });
            return res.status(403).json({
                success: false,
                error: 'لا تملك صلاحية حذف كورس لم تقم بنشره.'
            });
        }

        const title = targetDoc.articleTitle || targetDoc.title || 'كورس تطبيقي';
        await targetDoc.deleteOne();

        const actor = await getAuditActor(req);
        await writeAuditLog(AuditLog, {
            req,
            actor,
            action: 'حذف كورس تطبيقي (Admin)',
            target: title,
            status: 'success',
            metadata: { deckId: req.params.id }
        });

        return res.json({ success: true });
    } catch (error) {
        console.error('❌ Admin delete deck error:', error.message);
        return res.status(500).json({ success: false, error: 'تعذر حذف الكورس التطبيقي.' });
    }
});

module.exports = router;