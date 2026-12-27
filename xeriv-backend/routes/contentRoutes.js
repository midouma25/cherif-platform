const express = require('express');
const crypto = require('crypto');
const { z } = require('zod');
const Article = require('../models/Article');
const System = require('../models/System');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const Deck = require('../models/Deck');
const {
    protect,
    optionalProtect,
    adminOrSuper,
    protectOrAutomation
} = require('../middleware/authMiddleware');
const {
    aiEnrichLimiter,
    isSafeUrl,
    createZodValidator,
    writeAuditLog
} = require('../middleware/securityMiddleware');
const { enrichDeckSlides } = require('../services/deckEnricherService');

const router = express.Router();

const OBJECT_ID_RE = /^[a-fA-F0-9]{24}$/;
const URL_FIELD_RE = /(url|href|src|link|image|poster)$/i;

const isValidObjectId = (val) => OBJECT_ID_RE.test(String(val || '').trim());
const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const safeUrlSchema = (allowRelative = true, allowEmpty = true) =>
    z
        .string()
        .trim()
        .max(1000, { error: 'الرابط طويل جداً.' })
        .refine((v) => isSafeUrl(v, { allowRelative, allowEmpty }), {
            error: 'الرابط يحتوي على بروتوكول أو صيغة غير آمنة.'
        });

const assertSafeUrlsDeep = (value, depth = 0, seen = new WeakSet()) => {
    if (value === null || value === undefined || typeof value !== 'object') return { ok: true };
    if (depth > 10) return { ok: false, error: 'تجاوز عمق البنية المتداخلة الحد المسموح.' };
    if (seen.has(value)) return { ok: true };
    seen.add(value);

    if (Array.isArray(value)) {
        for (const item of value) {
            const res = assertSafeUrlsDeep(item, depth + 1, seen);
            if (!res.ok) return res;
        }
        return { ok: true };
    }

    for (const [key, val] of Object.entries(value)) {
        if (typeof val === 'string' && URL_FIELD_RE.test(key)) {
            if (!isSafeUrl(val, { allowRelative: true, allowEmpty: true })) {
                return { ok: false, error: `تم رفض رابط غير آمن داخل الحقل (${key}).` };
            }
        } else if (val && typeof val === 'object') {
            const res = assertSafeUrlsDeep(val, depth + 1, seen);
            if (!res.ok) return res;
        }
    }
    return { ok: true };
};

const getPublicWebBase = () => {
    const raw = String(process.env.PUBLIC_WEB_URL || process.env.PLATFORM_PUBLIC_URL || '')
        .trim()
        .replace(/\/+$/, '');
    if (raw && isSafeUrl(raw, { allowRelative: false, allowEmpty: false })) {
        return raw;
    }
    return '';
};

const normalizeTags = (tags) => {
    const list = Array.isArray(tags)
        ? tags
        : typeof tags === 'string'
        ? tags.split(',')
        : [];
    return list
        .map((t) => String(t || '').trim())
        .filter(Boolean)
        .slice(0, 30)
        .map((t) => t.slice(0, 60));
};

const calculateReadingTime = (sections = []) => {
    if (!Array.isArray(sections)) return 2;
    const words = sections.reduce((acc, s) => {
        const text = `${s?.heading || ''} ${s?.body || ''} ${s?.codeSnippet || ''}`;
        return acc + text.trim().split(/\s+/).filter(Boolean).length;
    }, 0);
    return Math.max(2, Math.ceil(words / 180));
};

const getUserDisplayName = (userDoc) => {
    if (!userDoc) return '';
    if (userDoc.fullName && String(userDoc.fullName).trim()) return String(userDoc.fullName).trim();
    if (userDoc.email) return String(userDoc.email).split('@')[0];
    return 'XERIV Engineer';
};

const getAuditActor = async (req) => {
    if (req.isAutomation) {
        return { fullName: 'XERIV AutoFactory', role: 'automation' };
    }
    if (!req.user?.id || !isValidObjectId(req.user.id)) {
        return { fullName: 'Unknown', role: req.user?.role || 'guest' };
    }
    const u = await User.findById(req.user.id).select('fullName email role').lean();
    if (u) return u;
    return { id: req.user.id, fullName: 'Admin', role: req.user.role || 'admin' };
};

const canViewDraft = (req, doc) => {
    if (!req.user) return false;
    if (req.user.role === 'admin' || req.user.role === 'superadmin') return true;
    return Boolean(doc?.author && String(doc.author) === String(req.user.id));
};

const resolveAuthorAttribution = async ({ authorId, authorEmail, fallbackAuthorName }) => {
    const cleanId = authorId ? String(authorId).trim() : '';

    if (cleanId && cleanId !== 'autofactory') {
        if (isValidObjectId(cleanId)) {
            const targetUser = await User.findById(cleanId).select('_id fullName email').lean();
            if (targetUser) {
                return { author: targetUser._id, authorName: getUserDisplayName(targetUser) };
            }
        }
        const userByName = await User.findOne({ fullName: cleanId })
            .select('_id fullName email')
            .lean();
        if (userByName) {
            return { author: userByName._id, authorName: getUserDisplayName(userByName) };
        }
        const err = new Error('تعذر العثور على حساب المؤلف المختار في قاعدة البيانات.');
        err.statusCode = 400;
        throw err;
    }

    if (authorEmail) {
        const normalized = String(authorEmail).toLowerCase().trim();
        const targetUser = await User.findOne({ email: normalized })
            .select('_id fullName email')
            .lean();
        if (targetUser) {
            return { author: targetUser._id, authorName: getUserDisplayName(targetUser) };
        }
    }

    return {
        author: null,
        authorName: String(fallbackAuthorName || 'XERIV AutoFactory').trim().slice(0, 100)
    };
};

const normalizeCourseBlueprint = (bp) => {
    if (!bp || typeof bp !== 'object' || Array.isArray(bp)) return null;
    const normalized = { ...bp };
    if (bp.phases !== undefined) {
        normalized.phases = Array.isArray(bp.phases) ? bp.phases.slice(0, 40) : [];
    }
    if (bp.copyPasteArsenal !== undefined) {
        normalized.copyPasteArsenal = Array.isArray(bp.copyPasteArsenal)
            ? bp.copyPasteArsenal.slice(0, 60)
            : [];
    }
    if (bp.prerequisites !== undefined) {
        normalized.prerequisites = Array.isArray(bp.prerequisites)
            ? bp.prerequisites.slice(0, 30)
            : [];
    }
    return normalized;
};

const deduplicateDecksBySlug = (items) => {
    const map = new Map();
    for (const item of items) {
        const formatted = formatDeckResponse(item);
        if (!formatted) continue;
        const key = String(formatted.slug || '').trim().toLowerCase() || String(formatted._id);
        if (!map.has(key)) {
            map.set(key, formatted);
        }
    }
    return Array.from(map.values());
};

// مخططات Zod 4
const tagsInputSchema = z
    .union([z.array(z.string().max(60)).max(30), z.string().max(800)])
    .optional();

const articleCreateSchema = z.object({
    articleTitle: z
        .string({ error: 'العنوان مطلوب.' })
        .trim()
        .min(2, { error: 'العنوان يجب أن يكون حرفين على الأقل.' })
        .max(240, { error: 'العنوان طويل جداً.' }),
    articleExcerpt: z.string().trim().max(1000).optional(),
    category: z.string().trim().max(120).optional(),
    tags: tagsInputSchema,
    status: z.enum(['draft', 'published']).optional().default('published'),
    sections: z.array(z.record(z.string(), z.unknown())).max(100).optional().default([]),
    contentType: z.enum(['article', 'crash_course', 'deck']).optional(),
    studioType: z.string().trim().max(80).optional(),
    courseBlueprint: z.record(z.string(), z.unknown()).nullable().optional(),
    coverImage: safeUrlSchema(true, true).optional(),
    authorId: z.string().trim().max(120).optional(),
    authorEmail: z.string().trim().max(254).optional(),
    authorName: z.string().trim().max(120).optional()
});

const articleUpdateSchema = z.object({
    articleTitle: z.string().trim().min(2).max(240).optional(),
    articleExcerpt: z.string().trim().max(1000).optional(),
    category: z.string().trim().max(120).optional(),
    tags: tagsInputSchema,
    status: z.enum(['draft', 'published']).optional(),
    sections: z.array(z.record(z.string(), z.unknown())).max(100).optional(),
    contentType: z.enum(['article', 'crash_course', 'deck']).optional(),
    studioType: z.string().trim().max(80).optional(),
    courseBlueprint: z.record(z.string(), z.unknown()).nullable().optional(),
    coverImage: safeUrlSchema(true, true).optional(),
    authorId: z.string().trim().max(120).optional()
});

const articlesLatestQuerySchema = z.object({
    contentType: z.enum(['article', 'crash_course', 'deck', '']).optional()
});

const systemCreateSchema = z.object({
    title: z.string({ error: 'اسم النظام مطلوب.' }).trim().min(2).max(160),
    category: z.string({ error: 'تصنيف النظام مطلوب.' }).trim().min(2).max(120),
    desc: z.string({ error: 'وصف النظام مطلوب.' }).trim().min(4).max(2000),
    results: z.string({ error: 'نتائج النظام مطلوبة.' }).trim().min(2).max(500),
    tech: z.union([z.array(z.string().max(60)).max(30), z.string().max(600)]).optional(),
    iconType: z.enum(['erp', 'bot', 'ai']).optional().default('erp'),
    status: z.enum(['draft', 'published']).optional().default('published')
});

const systemUpdateSchema = systemCreateSchema.partial();

const deckCreateSchema = z.object({
    title: z.string().trim().max(240).optional(),
    articleTitle: z.string().trim().max(240).optional(),
    sourceTitle: z.string().trim().max(240).optional(),
    slug: z.string().trim().max(160).optional(),
    excerpt: z.string().trim().max(1500).optional(),
    articleExcerpt: z.string().trim().max(1500).optional(),
    topic: z.string().trim().max(240).optional(),
    keyword: z.string().trim().max(80).optional(),
    triggerKeyword: z.string().trim().max(80).optional(),
    caption: z.string().trim().max(2500).optional(),
    category: z.string().trim().max(120).optional(),
    tags: tagsInputSchema,
    slides: z.array(z.record(z.string(), z.unknown())).max(40).optional(),
    images: z.array(safeUrlSchema(true, true)).max(30).optional(),
    coverImage: safeUrlSchema(true, true).optional(),
    course: z.record(z.string(), z.unknown()).nullable().optional(),
    courseMode: z.string().trim().max(60).optional(),
    strategyType: z.string().trim().max(60).optional(),
    targetOutcome: z.string().trim().max(500).optional(),
    blueprint: z.record(z.string(), z.unknown()).nullable().optional(),
    archetype: z.string().trim().max(60).optional(),
    isEnriched: z.boolean().optional(),
    enrichedProvider: z.string().trim().max(80).optional(),
    forgeCourseUrl: safeUrlSchema(true, true).nullable().optional(),
    pulseArticleUrl: safeUrlSchema(true, true).nullable().optional(),
    campaignDraft: z.record(z.string(), z.unknown()).nullable().optional(),
    status: z.enum(['draft', 'published']).optional().default('published'),
    authorId: z.string().trim().max(120).optional(),
    authorEmail: z.string().trim().max(254).optional(),
    author: z
        .union([
            z.string().trim().max(120),
            z.object({ name: z.string().trim().max(120).optional() })
        ])
        .optional(),
    authorName: z.string().trim().max(120).optional()
});

const deckUpdateSchema = deckCreateSchema.partial();

const enrichBodySchema = z.object({
    force: z.boolean().optional().default(false)
});

// مسارات المقالات والكراش كورس
router.get('/articles/authors', protect, adminOrSuper, async (_req, res) => {
    try {
        const users = await User.find({ isActive: { $ne: false } })
            .select('_id fullName email role')
            .sort({ role: -1, createdAt: 1 })
            .lean();

        const formattedUsers = users.map((u) => ({
            _id: u._id,
            fullName: getUserDisplayName(u),
            email: u.email,
            role: u.role
        }));

        return res.json({ success: true, data: formattedUsers });
    } catch (error) {
        console.error('❌ Fetch authors error:', error.message);
        return res.status(500).json({ success: false, error: 'تعذر جلب قائمة الحسابات.' });
    }
});

router.post(
    '/articles',
    protectOrAutomation,
    createZodValidator({ body: articleCreateSchema }),
    async (req, res) => {
        try {
            const data = req.validatedBody;

            const sectionUrlCheck = assertSafeUrlsDeep(data.sections);
            if (!sectionUrlCheck.ok) {
                return res.status(400).json({ success: false, error: sectionUrlCheck.error });
            }
            const bpUrlCheck = assertSafeUrlsDeep(data.courseBlueprint);
            if (!bpUrlCheck.ok) {
                return res.status(400).json({ success: false, error: bpUrlCheck.error });
            }

            const actor = await getAuditActor(req);
            const assignedBy = req.isAutomation ? 'XERIV AutoFactory' : getUserDisplayName(actor);

            let resolved;
            if (req.isAutomation) {
                resolved = await resolveAuthorAttribution({
                    authorId: data.authorId,
                    authorEmail: data.authorEmail,
                    fallbackAuthorName: data.authorName || 'XERIV AutoFactory'
                });
            } else if (req.user.role === 'superadmin' && (data.authorId || data.authorEmail)) {
                resolved = await resolveAuthorAttribution({
                    authorId: data.authorId,
                    authorEmail: data.authorEmail,
                    fallbackAuthorName: data.authorName || assignedBy
                });
            } else {
                resolved = { author: req.user.id, authorName: assignedBy };
            }

            const isCrashCourse =
                data.contentType === 'crash_course' ||
                data.studioType === 'business_saas' ||
                data.studioType === 'roadmap_steps' ||
                Boolean(data.courseBlueprint);

            const resolvedContentType = isCrashCourse ? 'crash_course' : 'article';
            const resolvedStudioType =
                data.studioType || (isCrashCourse ? 'business_saas' : 'template_binary');
            const parsedSections = Array.isArray(data.sections) ? data.sections : [];

            const articlePayload = {
                articleTitle: data.articleTitle,
                articleExcerpt:
                    data.articleExcerpt ||
                    (isCrashCourse
                        ? 'كراش كورس تطبيقي متكامل من أكاديمية XERIV Forge'
                        : 'تحليل تقني معمق من مرصد XERIV Pulse'),
                category:
                    data.category ||
                    (isCrashCourse ? 'خرائط التنفيذ التقنية' : 'هندسة النظم التقنية'),
                tags: normalizeTags(data.tags),
                status: data.status === 'draft' ? 'draft' : 'published',
                readingTime: calculateReadingTime(parsedSections),
                sections: parsedSections,
                contentType: resolvedContentType,
                studioType: resolvedStudioType,
                courseBlueprint: normalizeCourseBlueprint(data.courseBlueprint),
                author: resolved.author,
                authorId: req.isAutomation
                    ? data.authorId || 'autofactory'
                    : req.user.role === 'superadmin' && data.authorId
                    ? data.authorId
                    : String(req.user.id),
                authorName: resolved.authorName,
                assignedBy
            };

            if (data.coverImage !== undefined) articlePayload.coverImage = data.coverImage;
            if (articlePayload.status === 'published') articlePayload.publishedAt = new Date();

            const newArticle = await Article.create(articlePayload);

            await writeAuditLog(AuditLog, {
                req,
                actor,
                action: `نشر ${isCrashCourse ? 'كراش كورس' : 'مقال'} مسند إلى (${resolved.authorName})`,
                target: newArticle.articleTitle,
                status: 'success',
                metadata: { articleId: String(newArticle._id), contentType: resolvedContentType }
            });

            return res.status(201).json({
                success: true,
                articleId: newArticle._id,
                contentType: newArticle.contentType,
                data: newArticle
            });
        } catch (error) {
            if (error?.statusCode === 400) {
                return res.status(400).json({ success: false, error: error.message });
            }
            if (error?.code === 11000) {
                return res.status(409).json({ success: false, error: 'يوجد محتوى بنفس المعرّف (slug) مسبقاً.' });
            }
            if (error?.name === 'ValidationError') {
                return res.status(400).json({ success: false, error: 'بيانات المحتوى لا تطابق قواعد التحقق.' });
            }
            console.error('❌ خطأ في حفظ المحتوى:', error.message);
            return res.status(500).json({ success: false, error: 'تعذر حفظ المحتوى.' });
        }
    }
);

router.get(
    '/articles/latest',
    createZodValidator({ query: articlesLatestQuerySchema }),
    async (req, res) => {
        try {
            const ct = req.validatedQuery.contentType;
            const filter = { status: { $ne: 'draft' } };

            if (ct === 'crash_course') {
                filter.$or = [
                    { contentType: 'crash_course' },
                    { studioType: { $in: ['business_saas', 'roadmap_steps'] } }
                ];
            } else if (ct === 'deck') {
                filter.contentType = 'deck';
            } else if (ct === 'article') {
                filter.contentType = { $nin: ['crash_course', 'deck'] };
                filter.studioType = { $nin: ['business_saas', 'roadmap_steps'] };
            } else {
                filter.contentType = { $ne: 'deck' };
            }

            const articles = await Article.find(filter)
                .sort({ isFeatured: -1, createdAt: -1 })
                .limit(50)
                .lean();

            return res.json({ success: true, data: articles });
        } catch (error) {
            console.error('❌ Fetch latest articles error:', error.message);
            return res.status(500).json({ success: false, error: 'تعذر جلب المحتوى.' });
        }
    }
);

router.get('/articles/my', protect, adminOrSuper, async (req, res) => {
    try {
        const articles = await Article.find({
            author: req.user.id,
            contentType: { $ne: 'deck' }
        })
            .sort({ updatedAt: -1 })
            .lean();
        return res.json({ success: true, data: articles });
    } catch (error) {
        console.error('❌ Fetch my articles error:', error.message);
        return res.status(500).json({ success: false, error: 'تعذر جلب محتواك.' });
    }
});

router.get('/articles/:id', optionalProtect, async (req, res) => {
    try {
        const param = String(req.params.id || '').trim();
        if (!param || param.length > 200 || /[\u0000-\u001F\u007F]/.test(param)) {
            return res.status(404).json({ success: false, error: 'المحتوى غير موجود.' });
        }

        const query = isValidObjectId(param)
            ? { $or: [{ _id: param }, { slug: param }] }
            : { slug: param };

        const article = await Article.findOne(query).lean();
        if (!article) {
            return res.status(404).json({ success: false, error: 'المحتوى غير موجود.' });
        }

        if (article.status === 'draft' && !canViewDraft(req, article)) {
            return res.status(404).json({ success: false, error: 'المحتوى غير موجود.' });
        }

        return res.json({ success: true, data: article });
    } catch (error) {
        console.error('❌ Fetch article error:', error.message);
        return res.status(500).json({ success: false, error: 'تعذر جلب المحتوى.' });
    }
});

router.put(
    '/articles/:id',
    protect,
    adminOrSuper,
    createZodValidator({ body: articleUpdateSchema }),
    async (req, res) => {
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
                return res.status(403).json({
                    success: false,
                    error: 'لا تملك صلاحية تعديل محتوى لا يخصك.'
                });
            }

            const data = req.validatedBody;
            if (data.sections !== undefined) {
                const check = assertSafeUrlsDeep(data.sections);
                if (!check.ok) return res.status(400).json({ success: false, error: check.error });
            }
            if (data.courseBlueprint !== undefined) {
                const check = assertSafeUrlsDeep(data.courseBlueprint);
                if (!check.ok) return res.status(400).json({ success: false, error: check.error });
            }

            if (data.articleTitle !== undefined) article.articleTitle = data.articleTitle;
            if (data.articleExcerpt !== undefined) article.articleExcerpt = data.articleExcerpt;
            if (data.category !== undefined) article.category = data.category;
            if (data.tags !== undefined) article.tags = normalizeTags(data.tags);
            if (data.status !== undefined) {
                if (data.status === 'published' && article.status !== 'published' && !article.publishedAt) {
                    article.publishedAt = new Date();
                }
                article.status = data.status;
            }
            if (data.contentType !== undefined) article.contentType = data.contentType;
            if (data.studioType !== undefined) article.studioType = data.studioType;
            if (data.coverImage !== undefined) article.coverImage = data.coverImage;
            if (data.courseBlueprint !== undefined) {
                article.courseBlueprint = normalizeCourseBlueprint(data.courseBlueprint);
            }

            if (Array.isArray(data.sections)) {
                article.sections = data.sections;
                article.readingTime = calculateReadingTime(data.sections);
            }

            if (req.user.role === 'superadmin' && data.authorId !== undefined) {
                const resolved = await resolveAuthorAttribution({
                    authorId: data.authorId,
                    fallbackAuthorName: 'XERIV AutoFactory'
                });
                article.author = resolved.author;
                article.authorId = data.authorId || 'autofactory';
                article.authorName = resolved.authorName;
            }

            article.updatedAt = new Date();
            await article.save();

            const actor = await getAuditActor(req);
            await writeAuditLog(AuditLog, {
                req,
                actor,
                action: `تعديل محتوى (المؤلف: ${article.authorName})`,
                target: article.articleTitle,
                status: 'success',
                metadata: { articleId: String(article._id) }
            });

            return res.json({ success: true, data: article });
        } catch (error) {
            if (error?.statusCode === 400) {
                return res.status(400).json({ success: false, error: error.message });
            }
            if (error?.code === 11000) {
                return res.status(409).json({ success: false, error: 'يوجد محتوى بنفس المعرّف (slug) مسبقاً.' });
            }
            if (error?.name === 'ValidationError') {
                return res.status(400).json({ success: false, error: 'بيانات المحتوى لا تطابق قواعد التحقق.' });
            }
            console.error('❌ Update article error:', error.message);
            return res.status(500).json({ success: false, error: 'تعذر تحديث المحتوى.' });
        }
    }
);

router.delete('/articles/:id', protect, adminOrSuper, async (req, res) => {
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
            return res.status(403).json({
                success: false,
                error: 'لا تملك صلاحية حذف محتوى لم تقم بنشره.'
            });
        }

        const title = article.articleTitle;
        const deletedId = String(article._id);
        await article.deleteOne();

        const actor = await getAuditActor(req);
        await writeAuditLog(AuditLog, {
            req,
            actor,
            action: 'حذف محتوى',
            target: title,
            status: 'success',
            metadata: { articleId: deletedId }
        });

        return res.json({ success: true });
    } catch (error) {
        console.error('❌ Delete article error:', error.message);
        return res.status(500).json({ success: false, error: 'تعذر حذف المحتوى.' });
    }
});

// مسارات الأنظمة والبرمجيات
router.get('/systems', async (_req, res) => {
    try {
        const systems = await System.find({ status: { $ne: 'draft' } })
            .sort({ createdAt: -1 })
            .lean();
        return res.json({ success: true, data: systems });
    } catch (error) {
        console.error('❌ Fetch systems error:', error.message);
        return res.status(500).json({ success: false, error: 'تعذر جلب الأنظمة.' });
    }
});

router.get('/systems/my', protect, adminOrSuper, async (req, res) => {
    try {
        const systems = await System.find({ author: req.user.id })
            .sort({ createdAt: -1 })
            .lean();
        return res.json({ success: true, data: systems });
    } catch (error) {
        console.error('❌ Fetch my systems error:', error.message);
        return res.status(500).json({ success: false, error: 'تعذر جلب أنظمتك.' });
    }
});

router.post(
    '/systems',
    protect,
    adminOrSuper,
    createZodValidator({ body: systemCreateSchema }),
    async (req, res) => {
        try {
            const data = req.validatedBody;
            const actor = await getAuditActor(req);

            const newSystem = await System.create({
                title: data.title,
                category: data.category,
                desc: data.desc,
                results: data.results,
                tech: normalizeTags(data.tech),
                iconType: data.iconType,
                status: data.status,
                author: req.user.id,
                authorName: getUserDisplayName(actor) || 'XERIV Engineer'
            });

            await writeAuditLog(AuditLog, {
                req,
                actor,
                action: 'إطلاق نظام برمجي',
                target: newSystem.title,
                status: 'success',
                metadata: { systemId: String(newSystem._id) }
            });

            return res.status(201).json({ success: true, data: newSystem });
        } catch (error) {
            if (error?.name === 'ValidationError') {
                return res.status(400).json({ success: false, error: 'بيانات النظام غير صالحة.' });
            }
            console.error('❌ Create system error:', error.message);
            return res.status(500).json({ success: false, error: 'تعذر إضافة النظام.' });
        }
    }
);

router.put(
    '/systems/:id',
    protect,
    adminOrSuper,
    createZodValidator({ body: systemUpdateSchema }),
    async (req, res) => {
        try {
            if (!isValidObjectId(req.params.id)) {
                return res.status(400).json({ success: false, error: 'معرّف النظام غير صالح.' });
            }

            const system = await System.findById(req.params.id);
            if (!system) {
                return res.status(404).json({ success: false, error: 'النظام غير موجود.' });
            }

            const isOwner = system.author && String(system.author) === String(req.user.id);
            if (!isOwner && req.user.role !== 'superadmin') {
                return res.status(403).json({
                    success: false,
                    error: 'لا تملك صلاحية تعديل هذا البرنامج.'
                });
            }

            const data = req.validatedBody;
            if (data.title !== undefined) system.title = data.title;
            if (data.category !== undefined) system.category = data.category;
            if (data.desc !== undefined) system.desc = data.desc;
            if (data.results !== undefined) system.results = data.results;
            if (data.iconType !== undefined) system.iconType = data.iconType;
            if (data.status !== undefined) system.status = data.status;
            if (data.tech !== undefined) system.tech = normalizeTags(data.tech);

            await system.save();

            const actor = await getAuditActor(req);
            await writeAuditLog(AuditLog, {
                req,
                actor,
                action: 'تحديث نظام برمجي',
                target: system.title,
                status: 'success',
                metadata: { systemId: String(system._id) }
            });

            return res.json({ success: true, data: system });
        } catch (error) {
            if (error?.name === 'ValidationError') {
                return res.status(400).json({ success: false, error: 'بيانات النظام غير صالحة.' });
            }
            console.error('❌ Update system error:', error.message);
            return res.status(500).json({ success: false, error: 'تعذر تحديث النظام.' });
        }
    }
);

router.delete('/systems/:id', protect, adminOrSuper, async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({ success: false, error: 'معرّف النظام غير صالح.' });
        }

        const system = await System.findById(req.params.id);
        if (!system) {
            return res.status(404).json({ success: false, error: 'النظام غير موجود.' });
        }

        const isOwner = system.author && String(system.author) === String(req.user.id);
        if (!isOwner && req.user.role !== 'superadmin') {
            return res.status(403).json({
                success: false,
                error: 'لا تملك صلاحية حذف برنامج لم تقم بنشره.'
            });
        }

        const sysTitle = system.title;
        const sysId = String(system._id);
        await system.deleteOne();

        const actor = await getAuditActor(req);
        await writeAuditLog(AuditLog, {
            req,
            actor,
            action: 'حذف نظام برمجي',
            target: sysTitle,
            status: 'success',
            metadata: { systemId: sysId }
        });

        return res.json({ success: true });
    } catch (error) {
        console.error('❌ Delete system error:', error.message);
        return res.status(500).json({ success: false, error: 'تعذر حذف النظام.' });
    }
});

// مسارات الكورسات التطبيقية والأدلة البصرية (Decks)
const buildDeckSlug = (rawSlug, title) => {
    const base = String(rawSlug || title || 'xeriv-course')
        .trim()
        .toLowerCase()
        .replace(/[^\u0600-\u06FFa-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 120);

    if (rawSlug && String(rawSlug).trim() && base) return base;
    const suffix = crypto.randomBytes(3).toString('hex');
    return `${base || 'course'}-${suffix}`;
};

const mapModuleToSlideDeepDive = (mod, fallbackSubtitle = '') => {
    if (!mod) return null;
    const steps = Array.isArray(mod.stepByStepExecution)
        ? mod.stepByStepExecution.map((st) =>
              typeof st === 'string'
                  ? st
                  : `${st?.title ? `${st.title}: ` : ''}${st?.instruction || ''}`
          )
        : [];

    return {
        deepExplanation:
            mod.zeroToHeroConcept?.simpleExplanation || mod.goal || mod.deliverableSummary || '',
        realWorldScenario: mod.zeroToHeroConcept?.realWorldAnalogy || fallbackSubtitle || '',
        actionableSteps: steps,
        blueprintTitle: mod.practicalAsset?.filename || mod.practicalAsset?.title || mod.title || '',
        blueprintCode: mod.practicalAsset?.content || '',
        proPitfall: mod.masteryPitfall?.commonMistake
            ? `${mod.masteryPitfall.commonMistake} — الحل: ${mod.masteryPitfall.proSolution || ''}`
            : ''
    };
};

const formatDeckResponse = (doc) => {
    if (!doc) return null;
    const obj = doc.toObject ? doc.toObject() : doc;
    const resolvedCourse =
        obj.course || (obj.blueprint?.version === '2.0-course' ? obj.blueprint : null);
    const modules = Array.isArray(resolvedCourse?.modules) ? resolvedCourse.modules : [];
    const safeImages = Array.isArray(obj.images)
        ? obj.images.filter((img) => isSafeUrl(img, { allowRelative: true, allowEmpty: false }))
        : [];
    const rawCover = obj.coverImage || resolvedCourse?.hero?.coverImage || safeImages[0] || '';
    const resolvedCoverImage = isSafeUrl(rawCover, { allowRelative: true, allowEmpty: false })
        ? rawCover
        : '';

    return {
        ...obj,
        _id: obj._id,
        id: obj._id,
        contentType: 'deck',
        title:
            obj.articleTitle || obj.title || resolvedCourse?.hero?.title || obj.topic || 'كورس تطبيقي',
        articleTitle:
            obj.articleTitle || obj.title || resolvedCourse?.hero?.title || obj.topic || 'كورس تطبيقي',
        excerpt:
            obj.articleExcerpt ||
            obj.excerpt ||
            resolvedCourse?.hero?.subtitle ||
            obj.caption ||
            '',
        articleExcerpt:
            obj.articleExcerpt ||
            obj.excerpt ||
            resolvedCourse?.hero?.subtitle ||
            obj.caption ||
            '',
        triggerKeyword:
            obj.triggerKeyword ||
            resolvedCourse?.hero?.keyword ||
            resolvedCourse?.keyword ||
            'XERIV',
        coverImage: resolvedCoverImage,
        course: resolvedCourse,
        courseMode:
            obj.courseMode || resolvedCourse?.courseMode || obj.archetype || 'build_track',
        strategyType: obj.strategyType || resolvedCourse?.strategyType || 'custom',
        targetOutcome: obj.targetOutcome || resolvedCourse?.hero?.targetOutcome || '',
        modulesCount: obj.modulesCount || modules.length,
        images: safeImages,
        slides: Array.isArray(obj.slides) ? obj.slides : [],
        publishedAt: obj.publishedAt || obj.createdAt
    };
};

const findDeckDocument = async (rawIdOrSlug) => {
    let rawParam = String(rawIdOrSlug || '').trim();
    try {
        rawParam = decodeURIComponent(rawParam).trim();
    } catch {
        return { doc: null, model: null, rawParam: '' };
    }

    if (!rawParam || rawParam.length > 200 || /[\u0000-\u001F\u007F]/.test(rawParam)) {
        return { doc: null, model: null, rawParam: '' };
    }

    const orConditions = [
        { slug: rawParam },
        { slug: { $regex: new RegExp(`^${escapeRegex(rawParam)}$`, 'i') } }
    ];

    if (isValidObjectId(rawParam)) {
        orConditions.unshift({ _id: rawParam });
    }

    const fromDeck = await Deck.findOne({ $or: orConditions }).sort({ createdAt: -1 }).lean();
    if (fromDeck) return { doc: fromDeck, model: Deck, rawParam };

    const fromArticle = await Article.findOne({ contentType: 'deck', $or: orConditions })
        .sort({ createdAt: -1 })
        .lean();
    if (fromArticle) return { doc: fromArticle, model: Article, rawParam };

    return { doc: null, model: null, rawParam };
};

router.get('/decks', async (_req, res) => {
    try {
        const [fromDecks, fromArticles] = await Promise.all([
            Deck.find({ status: { $ne: 'draft' } })
                .sort({ isFeatured: -1, createdAt: -1 })
                .limit(50)
                .lean(),
            Article.find({ contentType: 'deck', status: { $ne: 'draft' } })
                .sort({ isFeatured: -1, createdAt: -1 })
                .limit(50)
                .lean()
        ]);

        return res.json({
            success: true,
            data: deduplicateDecksBySlug([...fromDecks, ...fromArticles])
        });
    } catch (error) {
        console.error('❌ خطأ في جلب الكورسات والأدلة التطبيقية:', error.message);
        return res.status(500).json({ success: false, error: 'تعذر جلب الكورسات التطبيقية.' });
    }
});

router.get('/decks/my', protect, adminOrSuper, async (req, res) => {
    try {
        const [fromDecks, fromArticles] = await Promise.all([
            Deck.find({ author: req.user.id }).sort({ updatedAt: -1, createdAt: -1 }).lean(),
            Article.find({ author: req.user.id, contentType: 'deck' })
                .sort({ updatedAt: -1, createdAt: -1 })
                .lean()
        ]);

        return res.json({
            success: true,
            data: deduplicateDecksBySlug([...fromDecks, ...fromArticles])
        });
    } catch (error) {
        console.error('❌ خطأ في جلب كورساتك التطبيقية:', error.message);
        return res.status(500).json({ success: false, error: 'تعذر جلب كورساتك التطبيقية.' });
    }
});

router.post(
    '/decks',
    protectOrAutomation,
    createZodValidator({ body: deckCreateSchema }),
    async (req, res) => {
        try {
            const data = req.validatedBody;

            for (const field of [data.slides, data.course, data.blueprint, data.campaignDraft]) {
                const check = assertSafeUrlsDeep(field);
                if (!check.ok) {
                    return res.status(400).json({ success: false, error: check.error });
                }
            }

            const resolvedCourse =
                data.course ||
                (data.blueprint?.version === '2.0-course' || Array.isArray(data.blueprint?.modules)
                    ? { ...data.blueprint }
                    : null);

            const resolvedTitle =
                data.title ||
                data.articleTitle ||
                resolvedCourse?.hero?.title ||
                data.blueprint?.hero?.title ||
                data.sourceTitle ||
                data.topic;

            if (!resolvedTitle) {
                return res.status(400).json({ success: false, error: 'عنوان الكورس أو الدليل مطلوب.' });
            }

            const safeImages = Array.isArray(data.images)
                ? data.images
                      .map((img) => String(img || '').trim())
                      .filter((img) => img && isSafeUrl(img, { allowRelative: true, allowEmpty: false }))
                : [];

            const rawCover =
                data.coverImage || resolvedCourse?.hero?.coverImage || safeImages[0] || '';
            const resolvedCoverImage = isSafeUrl(rawCover, { allowRelative: true, allowEmpty: true })
                ? rawCover
                : '';

            if (
                resolvedCourse &&
                resolvedCourse.hero &&
                typeof resolvedCourse.hero === 'object' &&
                !resolvedCourse.hero.coverImage &&
                resolvedCoverImage
            ) {
                resolvedCourse.hero.coverImage = resolvedCoverImage;
            }

            let safeSlides = Array.isArray(data.slides) ? data.slides : [];
            const courseModules = Array.isArray(resolvedCourse?.modules) ? resolvedCourse.modules : [];

            if (courseModules.length > 0) {
                if (safeSlides.length === 0) {
                    safeSlides = courseModules.map((mod, idx) => ({
                        slideNumber: mod.sourceSlideNumber || idx + 1,
                        title: mod.title,
                        text: mod.goal || mod.deliverableSummary || '',
                        deepDive: mapModuleToSlideDeepDive(mod, resolvedCourse?.hero?.subtitle || '')
                    }));
                } else {
                    safeSlides = safeSlides.map((slide, idx) => {
                        const matchedModule =
                            courseModules.find(
                                (m) => Number(m.sourceSlideNumber) === Number(slide.slideNumber)
                            ) ||
                            courseModules[idx] ||
                            null;

                        if (matchedModule && !slide.deepDive) {
                            return {
                                ...slide,
                                deepDive: mapModuleToSlideDeepDive(
                                    matchedModule,
                                    resolvedCourse?.hero?.subtitle || ''
                                )
                            };
                        }
                        return slide;
                    });
                }
            } else if (safeSlides.length === 0 && data.blueprint && Array.isArray(data.blueprint.phases)) {
                const arsenal = Array.isArray(data.blueprint.copyPasteArsenal)
                    ? data.blueprint.copyPasteArsenal
                    : [];
                safeSlides = data.blueprint.phases.map((phase, idx) => {
                    const tasks = Array.isArray(phase?.tasks) ? phase.tasks : [];
                    const steps = tasks
                        .map((t) => (typeof t === 'string' ? t : t?.title || ''))
                        .filter(Boolean);
                    const art = arsenal[idx] || null;
                    return {
                        title: phase?.timeframe
                            ? `${phase.timeframe} — ${phase.title}`
                            : phase?.title || `المرحلة ${idx + 1}`,
                        text: phase?.subtitle || phase?.summary || phase?.description || '',
                        deepDive: {
                            deepExplanation: phase?.description || phase?.summary || phase?.title || '',
                            realWorldScenario: data.blueprint?.hero?.subtitle || '',
                            actionableSteps: steps,
                            blueprintTitle: art?.title || '',
                            blueprintCode: art?.code || art?.prompt || art?.template || art?.content || '',
                            proPitfall: phase?.pitfall || ''
                        }
                    };
                });
            }

            if (
                safeImages.length === 0 &&
                safeSlides.length === 0 &&
                !resolvedCourse &&
                !data.blueprint &&
                !resolvedCoverImage
            ) {
                return res.status(400).json({
                    success: false,
                    error: 'بيانات الكورس ناقصة: يجب توفير وحدات الكورس (course) أو الشرائح (slides).'
                });
            }

            const actor = await getAuditActor(req);
            const assignedBy = req.isAutomation ? 'XERIV AutoFactory' : getUserDisplayName(actor);
            const incomingAuthorName =
                data.authorName ||
                (typeof data.author === 'string' ? data.author : data.author?.name) ||
                'XERIV AutoFactory';

            let resolved;
            if (req.isAutomation) {
                resolved = await resolveAuthorAttribution({
                    authorId: data.authorId,
                    authorEmail: data.authorEmail,
                    fallbackAuthorName: incomingAuthorName
                });
            } else if (req.user.role === 'superadmin' && (data.authorId || data.authorEmail)) {
                resolved = await resolveAuthorAttribution({
                    authorId: data.authorId,
                    authorEmail: data.authorEmail,
                    fallbackAuthorName: incomingAuthorName
                });
            } else {
                resolved = { author: req.user.id, authorName: assignedBy };
            }

            const resolvedSlug = buildDeckSlug(data.slug, resolvedTitle);
            const resolvedKeyword =
                data.triggerKeyword ||
                data.keyword ||
                resolvedCourse?.hero?.keyword ||
                resolvedCourse?.keyword ||
                data.blueprint?.hero?.keyword ||
                'XERIV';

            const resolvedCourseMode =
                data.courseMode ||
                resolvedCourse?.courseMode ||
                data.archetype ||
                data.blueprint?.archetype ||
                'build_track';

            const resolvedStrategyType =
                data.strategyType || resolvedCourse?.strategyType || 'custom';

            const resolvedTargetOutcome =
                data.targetOutcome || resolvedCourse?.hero?.targetOutcome || '';

            const slidesAlreadyEnriched =
                Boolean(data.isEnriched) ||
                courseModules.length > 0 ||
                (safeSlides.length > 0 &&
                    safeSlides.every(
                        (s) =>
                            s?.deepDive &&
                            typeof s.deepDive.deepExplanation === 'string' &&
                            s.deepDive.deepExplanation.length > 5
                    ));

            const resolvedExcerpt =
                data.excerpt ||
                data.articleExcerpt ||
                resolvedCourse?.hero?.subtitle ||
                data.blueprint?.hero?.subtitle ||
                data.caption ||
                data.topic ||
                'كورس تطبيقي متدرج من الصفر حتى الاحتراف على منصة XERIV';

            const payload = {
                title: resolvedTitle,
                articleTitle: resolvedTitle,
                slug: resolvedSlug,
                excerpt: resolvedExcerpt,
                articleExcerpt: resolvedExcerpt,
                category: data.category || 'كورسات وأدلة XERIV التطبيقية',
                tags: normalizeTags(data.tags),
                status: data.status === 'draft' ? 'draft' : 'published',
                contentType: 'deck',
                studioType: 'visual_deck',
                topic: data.topic || data.sourceTitle || resolvedKeyword || resolvedTitle,
                triggerKeyword: resolvedKeyword,
                caption: data.caption || '',
                slides: safeSlides,
                images: safeImages,
                coverImage: resolvedCoverImage,
                course: resolvedCourse,
                courseMode: resolvedCourseMode,
                strategyType: resolvedStrategyType,
                targetOutcome: resolvedTargetOutcome,
                modulesCount: courseModules.length,
                blueprint: data.blueprint || resolvedCourse || null,
                archetype: resolvedCourseMode,
                isEnriched: slidesAlreadyEnriched,
                enrichedProvider: slidesAlreadyEnriched
                    ? data.enrichedProvider ||
                      (courseModules.length > 0 ? 'xeriv-course-compiler-v2' : 'autofactory-blueprint')
                    : '',
                enrichedAt: slidesAlreadyEnriched ? new Date() : null,
                forgeCourseUrl: data.forgeCourseUrl || null,
                pulseArticleUrl: data.pulseArticleUrl || null,
                campaignDraft: data.campaignDraft || null,
                author: resolved.author,
                authorId: req.isAutomation
                    ? data.authorId || 'autofactory'
                    : req.user.role === 'superadmin' && data.authorId
                    ? data.authorId
                    : String(req.user.id),
                authorName: resolved.authorName,
                assignedBy
            };

            const deckDoc = await Deck.create(payload);

            await writeAuditLog(AuditLog, {
                req,
                actor,
                action: `نشر كورس تطبيقي (${resolvedCourseMode}) مسند إلى (${resolved.authorName})`,
                target: resolvedTitle,
                status: 'success',
                metadata: { deckId: String(deckDoc._id), slug: resolvedSlug }
            });

            const formattedDeck = formatDeckResponse(deckDoc);
            const webBase = getPublicWebBase();
            const deckPath = `/decks/${deckDoc._id}`;
            const fullUrl = webBase ? `${webBase}${deckPath}` : deckPath;

            return res.status(201).json({
                success: true,
                articleId: deckDoc._id,
                deckId: deckDoc._id,
                slug: resolvedSlug,
                deck: formattedDeck,
                data: formattedDeck,
                deckUrl: fullUrl,
                publicUrl: fullUrl
            });
        } catch (error) {
            if (error?.statusCode === 400) {
                return res.status(400).json({ success: false, error: error.message });
            }
            if (error?.code === 11000) {
                return res.status(409).json({
                    success: false,
                    error: 'يوجد كورس أو دليل بنفس المعرّف (slug) مسبقاً.'
                });
            }
            if (error?.name === 'ValidationError') {
                return res.status(400).json({
                    success: false,
                    error: 'بيانات الكورس لا تطابق قواعد التحقق.'
                });
            }
            console.error('❌ خطأ في حفظ الكورس التطبيقي:', error.message);
            return res.status(500).json({ success: false, error: 'تعذر حفظ الكورس التطبيقي.' });
        }
    }
);

router.get('/decks/:id', optionalProtect, async (req, res) => {
    try {
        const { doc } = await findDeckDocument(req.params.id);
        if (!doc) {
            return res.status(404).json({ success: false, error: 'الكورس أو الدليل غير موجود.' });
        }
        if (doc.status === 'draft' && !canViewDraft(req, doc)) {
            return res.status(404).json({ success: false, error: 'الكورس أو الدليل غير موجود.' });
        }

        return res.json({ success: true, data: formatDeckResponse(doc) });
    } catch (error) {
        console.error('❌ خطأ في جلب تفاصيل الكورس:', error.message);
        return res.status(500).json({ success: false, error: 'تعذر جلب تفاصيل الكورس.' });
    }
});

router.put(
    '/decks/:id',
    protect,
    adminOrSuper,
    createZodValidator({ body: deckUpdateSchema }),
    async (req, res) => {
        try {
            const { doc, model } = await findDeckDocument(req.params.id);
            if (!doc || !model) {
                return res.status(404).json({ success: false, error: 'الكورس أو الدليل غير موجود.' });
            }

            const isOwner = doc.author && String(doc.author) === String(req.user.id);
            if (!isOwner && req.user.role !== 'superadmin') {
                return res.status(403).json({
                    success: false,
                    error: 'لا تملك صلاحية تعديل كورس لا يخصك.'
                });
            }

            const data = req.validatedBody;
            for (const field of [data.slides, data.course, data.blueprint, data.campaignDraft]) {
                if (field !== undefined) {
                    const check = assertSafeUrlsDeep(field);
                    if (!check.ok) {
                        return res.status(400).json({ success: false, error: check.error });
                    }
                }
            }

            const resolvedCourse =
                data.course !== undefined
                    ? data.course
                    : data.blueprint !== undefined &&
                      (data.blueprint?.version === '2.0-course' ||
                          Array.isArray(data.blueprint?.modules))
                    ? data.blueprint
                    : doc.course || (doc.blueprint?.version === '2.0-course' ? doc.blueprint : null);

            const courseModules = Array.isArray(resolvedCourse?.modules) ? resolvedCourse.modules : [];
            const resolvedTitle =
                data.title ||
                data.articleTitle ||
                resolvedCourse?.hero?.title ||
                doc.articleTitle ||
                doc.title;

            const resolvedExcerpt =
                data.excerpt !== undefined
                    ? data.excerpt
                    : data.articleExcerpt !== undefined
                    ? data.articleExcerpt
                    : resolvedCourse?.hero?.subtitle || doc.articleExcerpt || doc.excerpt || '';

            const resolvedKeyword =
                data.triggerKeyword ||
                data.keyword ||
                resolvedCourse?.hero?.keyword ||
                doc.triggerKeyword ||
                'XERIV';

            const resolvedCourseMode =
                data.courseMode || resolvedCourse?.courseMode || doc.courseMode || 'build_track';
            const resolvedStrategyType =
                data.strategyType || resolvedCourse?.strategyType || doc.strategyType || 'custom';
            const resolvedTargetOutcome =
                data.targetOutcome !== undefined
                    ? data.targetOutcome
                    : resolvedCourse?.hero?.targetOutcome || doc.targetOutcome || '';

            const safeImages = Array.isArray(data.images)
                ? data.images
                      .map((img) => String(img || '').trim())
                      .filter((img) => img && isSafeUrl(img, { allowRelative: true, allowEmpty: false }))
                : Array.isArray(doc.images)
                ? doc.images.filter(Boolean)
                : [];

            const rawCover =
                data.coverImage !== undefined
                    ? String(data.coverImage || '').trim()
                    : resolvedCourse?.hero?.coverImage || doc.coverImage || safeImages[0] || '';
            const resolvedCoverImage = isSafeUrl(rawCover, { allowRelative: true, allowEmpty: true })
                ? rawCover
                : '';

            if (
                resolvedCourse &&
                resolvedCourse.hero &&
                typeof resolvedCourse.hero === 'object' &&
                !resolvedCourse.hero.coverImage &&
                resolvedCoverImage
            ) {
                resolvedCourse.hero.coverImage = resolvedCoverImage;
            }

            let safeSlides = Array.isArray(data.slides)
                ? data.slides
                : Array.isArray(doc.slides)
                ? doc.slides
                : [];
            if (courseModules.length > 0) {
                if (Array.isArray(data.slides) && data.slides.length > 0) {
                    safeSlides = data.slides.map((slide, idx) => {
                        const matchedModule =
                            courseModules.find(
                                (m) => Number(m.sourceSlideNumber) === Number(slide.slideNumber)
                            ) ||
                            courseModules[idx] ||
                            null;
                        if (matchedModule) {
                            return {
                                ...slide,
                                title: slide.title || matchedModule.title,
                                text:
                                    slide.text ||
                                    matchedModule.goal ||
                                    matchedModule.deliverableSummary ||
                                    '',
                                deepDive:
                                    slide.deepDive ||
                                    mapModuleToSlideDeepDive(matchedModule, resolvedExcerpt)
                            };
                        }
                        return slide;
                    });
                } else {
                    safeSlides = courseModules.map((mod, idx) => ({
                        slideNumber: mod.sourceSlideNumber || idx + 1,
                        title: mod.title,
                        text: mod.goal || mod.deliverableSummary || '',
                        deepDive: mapModuleToSlideDeepDive(mod, resolvedExcerpt)
                    }));
                }
            }

            const updatePayload = {
                title: resolvedTitle,
                articleTitle: resolvedTitle,
                excerpt: resolvedExcerpt,
                articleExcerpt: resolvedExcerpt,
                category: data.category || doc.category || 'كورسات وأدلة XERIV التطبيقية',
                tags: data.tags !== undefined ? normalizeTags(data.tags) : doc.tags || [],
                status: data.status || doc.status || 'published',
                topic: data.topic || resolvedTitle,
                triggerKeyword: resolvedKeyword,
                caption: data.caption !== undefined ? data.caption : doc.caption || '',
                slides: safeSlides,
                images: safeImages,
                coverImage: resolvedCoverImage,
                course: resolvedCourse,
                courseMode: resolvedCourseMode,
                strategyType: resolvedStrategyType,
                targetOutcome: resolvedTargetOutcome,
                modulesCount: courseModules.length,
                blueprint: data.blueprint !== undefined ? data.blueprint : resolvedCourse,
                archetype: resolvedCourseMode,
                isEnriched: courseModules.length > 0 ? true : doc.isEnriched,
                updatedAt: new Date()
            };

            if (data.forgeCourseUrl !== undefined) updatePayload.forgeCourseUrl = data.forgeCourseUrl;
            if (data.pulseArticleUrl !== undefined) updatePayload.pulseArticleUrl = data.pulseArticleUrl;
            if (data.campaignDraft !== undefined) updatePayload.campaignDraft = data.campaignDraft;

            if (
                req.user.role === 'superadmin' &&
                (data.authorId !== undefined || data.authorEmail !== undefined)
            ) {
                const resolvedAuth = await resolveAuthorAttribution({
                    authorId: data.authorId,
                    authorEmail: data.authorEmail,
                    fallbackAuthorName: data.authorName || doc.authorName || 'XERIV AutoFactory'
                });
                updatePayload.author = resolvedAuth.author;
                updatePayload.authorId = data.authorId || 'autofactory';
                updatePayload.authorName = resolvedAuth.authorName;
            }

            const updatedDoc = await model
                .findByIdAndUpdate(
                    doc._id,
                    { $set: updatePayload },
                    { returnDocument: 'after' }
                )
                .lean();

            const actor = await getAuditActor(req);
            await writeAuditLog(AuditLog, {
                req,
                actor,
                action: `تعديل كورس تطبيقي (المؤلف: ${updatePayload.authorName || doc.authorName})`,
                target: resolvedTitle,
                status: 'success',
                metadata: { deckId: String(doc._id) }
            });

            return res.json({ success: true, data: formatDeckResponse(updatedDoc) });
        } catch (error) {
            if (error?.statusCode === 400) {
                return res.status(400).json({ success: false, error: error.message });
            }
            if (error?.code === 11000) {
                return res.status(409).json({ success: false, error: 'يوجد كورس أو دليل بنفس المعرّف (slug) مسبقاً.' });
            }
            if (error?.name === 'ValidationError') {
                return res.status(400).json({ success: false, error: 'بيانات الكورس لا تطابق قواعد التحقق.' });
            }
            console.error('❌ خطأ في تحديث الكورس التطبيقي:', error.message);
            return res.status(500).json({ success: false, error: 'تعذر تحديث الكورس التطبيقي.' });
        }
    }
);

router.delete('/decks/:id', protect, adminOrSuper, async (req, res) => {
    try {
        const { doc, model } = await findDeckDocument(req.params.id);
        if (!doc || !model) {
            return res.status(404).json({ success: false, error: 'الكورس أو الدليل غير موجود.' });
        }

        const isOwner = doc.author && String(doc.author) === String(req.user.id);
        if (!isOwner && req.user.role !== 'superadmin') {
            return res.status(403).json({
                success: false,
                error: 'لا تملك صلاحية حذف كورس لم تقم بنشره.'
            });
        }

        const targetTitle = doc.articleTitle || doc.title || 'كورس تطبيقي';
        const deletedId = String(doc._id);
        await model.findByIdAndDelete(doc._id);

        const actor = await getAuditActor(req);
        await writeAuditLog(AuditLog, {
            req,
            actor,
            action: 'حذف كورس تطبيقي',
            target: targetTitle,
            status: 'success',
            metadata: { deckId: deletedId }
        });

        return res.json({ success: true });
    } catch (error) {
        console.error('❌ خطأ في حذف الكورس التطبيقي:', error.message);
        return res.status(500).json({ success: false, error: 'تعذر حذف الكورس التطبيقي.' });
    }
});

const activeEnrichments = new Map();

router.post(
    '/decks/:id/enrich',
    protect,
    adminOrSuper,
    aiEnrichLimiter,
    createZodValidator({ body: enrichBodySchema }),
    async (req, res) => {
        try {
            const { force } = req.validatedBody;
            const { doc, model } = await findDeckDocument(req.params.id);

            if (!doc || !model) {
                return res.status(404).json({ success: false, error: 'الدليل غير موجود.' });
            }

            const isOwner = doc.author && String(doc.author) === String(req.user.id);
            if (!isOwner && req.user.role !== 'superadmin') {
                return res.status(403).json({
                    success: false,
                    error: 'لا تملك صلاحية تعميق كورس لا يخصك.'
                });
            }

            if (doc.course && Array.isArray(doc.course.modules) && doc.course.modules.length > 0 && !force) {
                return res.json({ success: true, cached: true, data: formatDeckResponse(doc) });
            }

            const existingSlides = Array.isArray(doc.slides) ? doc.slides : [];
            if (existingSlides.length === 0) {
                return res.status(400).json({
                    success: false,
                    error: 'لا توجد نصوص شرائح (slides) لتعميقها.'
                });
            }

            const alreadyEnriched = existingSlides.every(
                (s) =>
                    s?.deepDive &&
                    typeof s.deepDive.deepExplanation === 'string' &&
                    s.deepDive.deepExplanation.length > 10
            );

            if (alreadyEnriched && !force) {
                return res.json({ success: true, cached: true, data: formatDeckResponse(doc) });
            }

            const lockKey = String(doc._id);
            if (activeEnrichments.has(lockKey)) {
                const sharedResult = await activeEnrichments.get(lockKey);
                return res.json(sharedResult);
            }

            const actor = await getAuditActor(req);

            const enrichmentPromise = (async () => {
                const { enrichedSlides, provider } = await enrichDeckSlides({
                    title: doc.articleTitle || doc.title || doc.topic,
                    topic: doc.topic,
                    category: doc.category,
                    excerpt: doc.articleExcerpt || doc.excerpt || doc.caption,
                    slides: existingSlides
                });

                const deepUrlCheck = assertSafeUrlsDeep(enrichedSlides);
                if (!deepUrlCheck.ok) {
                    const err = new Error(deepUrlCheck.error);
                    err.statusCode = 400;
                    throw err;
                }

                const updatedDoc = await model
                    .findByIdAndUpdate(
                        doc._id,
                        {
                            $set: {
                                slides: enrichedSlides,
                                isEnriched: true,
                                enrichedProvider: provider,
                                enrichedAt: new Date()
                            }
                        },
                        { returnDocument: 'after' }
                    )
                    .lean();

                await writeAuditLog(AuditLog, {
                    req,
                    actor,
                    action: 'تعميق دليل بصري بالذكاء الاصطناعي',
                    target: doc.articleTitle || doc.title || String(doc._id),
                    status: 'success',
                    metadata: { deckId: String(doc._id), provider, force }
                });

                return {
                    success: true,
                    cached: false,
                    provider,
                    data: formatDeckResponse(updatedDoc || { ...doc, slides: enrichedSlides })
                };
            })();

            activeEnrichments.set(lockKey, enrichmentPromise);
            try {
                const result = await enrichmentPromise;
                return res.json(result);
            } finally {
                activeEnrichments.delete(lockKey);
            }
        } catch (error) {
            if (error?.statusCode === 400) {
                return res.status(400).json({ success: false, error: error.message });
            }
            console.error('❌ خطأ في المسار التوليدي لتعميق الشرائح:', error.message);
            return res.status(500).json({
                success: false,
                error: 'تعذر توليد التفاصيل الهندسية للشرائح.'
            });
        }
    }
);

module.exports = router;