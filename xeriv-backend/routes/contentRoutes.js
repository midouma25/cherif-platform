const express = require('express');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const Article = require('../models/Article');
const System = require('../models/System');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { protect, adminOrSuper } = require('../middleware/authMiddleware');
const Deck = require('../models/Deck');
const { enrichDeckSlides } = require('../services/deckEnricherService');


const router = express.Router();

const calculateReadingTime = (sections = []) => {
    const words = sections.reduce((acc, s) => {
        const text = `${s.heading || ''} ${s.body || ''} ${s.codeSnippet || ''}`;
        return acc + text.trim().split(/\s+/).length;
    }, 0);
    return Math.max(2, Math.ceil(words / 180));
};

const getUserDisplayName = (userDoc) => {
    if (!userDoc) return '';
    if (userDoc.fullName && String(userDoc.fullName).trim()) return String(userDoc.fullName).trim();
    if (userDoc.name && String(userDoc.name).trim()) return String(userDoc.name).trim();
    if (userDoc.username && String(userDoc.username).trim()) return String(userDoc.username).trim();
    if (userDoc.firstName) {
        return `${userDoc.firstName} ${userDoc.lastName || ''}`.trim();
    }
    if (userDoc.email) {
        return String(userDoc.email).split('@')[0];
    }
    return 'XERIV Engineer';
};

const resolveAuthorAttribution = async ({ authorId, authorEmail, fallbackAuthorName }) => {
    const cleanId = authorId ? String(authorId).trim() : '';

    if (cleanId && cleanId !== 'autofactory') {
        if (mongoose.Types.ObjectId.isValid(cleanId)) {
            const targetUser = await User.findById(cleanId);
            if (targetUser) {
                return { author: targetUser._id, authorName: getUserDisplayName(targetUser) };
            }
        }
        const userByName = await User.findOne({
            $or: [{ fullName: cleanId }, { name: cleanId }, { username: cleanId }]
        });
        if (userByName) {
            return { author: userByName._id, authorName: getUserDisplayName(userByName) };
        }
        throw new Error('تعذر العثور على حساب المؤلف المختار في قاعدة البيانات.');
    }

    if (authorEmail) {
        const targetUser = await User.findOne({ email: String(authorEmail).toLowerCase().trim() });
        if (targetUser) {
            return { author: targetUser._id, authorName: getUserDisplayName(targetUser) };
        }
    }

    return {
        author: null,
        authorName: fallbackAuthorName || 'غربي محمد الشريف'
    };
};

// ==========================================
// 📰 مسارات المحتوى (Articles Pulse & Crash Courses Forge)
// ==========================================

router.get('/articles/authors', async (req, res) => {
    try {
        const users = await User.find({ isActive: { $ne: false } })
            .select('_id fullName name username firstName lastName email role')
            .sort({ role: -1, createdAt: 1 });

        const formattedUsers = users.map((u) => ({
            _id: u._id,
            fullName: getUserDisplayName(u),
            email: u.email,
            role: u.role
        }));

        res.json({ success: true, data: formattedUsers });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب قائمة الحسابات.' });
    }
});

router.post('/articles', async (req, res) => {
    try {
        const {
            articleTitle,
            articleExcerpt,
            category,
            tags,
            status,
            sections,
            contentType,
            studioType,
            courseBlueprint,
            authorId,
            authorEmail,
            authorName: customAuthorName
        } = req.body;

        if (!articleTitle) {
            return res.status(400).json({ success: false, error: 'العنوان مطلوب.' });
        }

        let callerUser = null;
        let actorRole = 'automation';

        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            try {
                const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
                if (decoded.role !== 'admin' && decoded.role !== 'superadmin') {
                    return res.status(403).json({ success: false, error: 'غير مصرح لك بنشر المحتوى.' });
                }
                callerUser = await User.findById(decoded.id);
                actorRole = decoded.role;
            } catch {
                return res.status(401).json({ success: false, error: 'توكن غير صالح.' });
            }
        }

        let resolved = { author: null, authorName: 'XERIV AutoFactory' };
        let assignedBy = 'XERIV AutoFactory';

        if (callerUser) {
            assignedBy = getUserDisplayName(callerUser);
            if (actorRole === 'superadmin' && (authorId || authorEmail)) {
                resolved = await resolveAuthorAttribution({
                    authorId,
                    authorEmail,
                    fallbackAuthorName: customAuthorName || 'XERIV AutoFactory'
                });
            } else {
                resolved = { author: callerUser._id, authorName: assignedBy };
            }
        } else {
            resolved = await resolveAuthorAttribution({
                authorId,
                authorEmail,
                fallbackAuthorName: customAuthorName || 'XERIV AutoFactory'
            });
        }

        const isCrashCourse =
            contentType === 'crash_course' ||
            studioType === 'business_saas' ||
            studioType === 'roadmap_steps' ||
            Boolean(courseBlueprint);

        const resolvedContentType = isCrashCourse ? 'crash_course' : 'article';
        const resolvedStudioType = studioType || (isCrashCourse ? 'business_saas' : 'template_binary');

        const cleanTags = Array.isArray(tags)
            ? tags
            : String(tags || '').split(',').map(t => t.trim()).filter(Boolean);

        const parsedSections = Array.isArray(sections) && sections.length > 0 ? sections : [];

        const newArticle = await Article.create({
            articleTitle,
            articleExcerpt: articleExcerpt || (
                isCrashCourse
                    ? 'كراش كورس تطبيقي متكامل من أكاديمية XERIV Forge'
                    : 'تحليل تقني معمق من مرصد XERIV Pulse'
            ),
            category: category || (isCrashCourse ? 'خرائط التنفيذ التقنية' : 'هندسة النظم التقنية'),
            tags: cleanTags,
            status: status === 'draft' ? 'draft' : 'published',
            readingTime: calculateReadingTime(parsedSections),
            sections: parsedSections,
            contentType: resolvedContentType,
            studioType: resolvedStudioType,
            courseBlueprint: courseBlueprint || null,
            author: resolved.author,
            authorId: authorId || 'autofactory',
            authorName: resolved.authorName,
            assignedBy
        });

        await AuditLog.create({
            actorName: assignedBy,
            actorRole,
            action: `نشر ${isCrashCourse ? 'كراش كورس' : 'مقال'} مسند إلى (${resolved.authorName})`,
            target: newArticle.articleTitle
        });

        console.log(`📥 تم حفظ [${resolvedContentType}] بنجاح: "${newArticle.articleTitle}" | ID: ${newArticle._id}`);

        res.status(201).json({
            success: true,
            articleId: newArticle._id,
            contentType: newArticle.contentType,
            data: newArticle
        });
    } catch (error) {
        console.error('❌ خطأ في حفظ المحتوى:', error);
        res.status(500).json({ success: false, error: 'تعذر حفظ المحتوى.' });
    }
});

router.get('/articles/latest', async (req, res) => {
    try {
        const filter = { status: { $ne: 'draft' } };

        if (req.query.contentType === 'crash_course') {
            filter.$or = [
                { contentType: 'crash_course' },
                { studioType: { $in: ['business_saas', 'roadmap_steps'] } }
            ];
        } else if (req.query.contentType === 'deck') {
            filter.contentType = 'deck';
        } else if (req.query.contentType === 'article') {
            filter.contentType = { $nin: ['crash_course', 'deck'] };
            filter.studioType = { $nin: ['business_saas', 'roadmap_steps'] };
        } else {
            filter.contentType = { $ne: 'deck' };
        }

        const articles = await Article.find(filter)
            .sort({ isFeatured: -1, createdAt: -1 })
            .limit(50);

        res.json({ success: true, data: articles });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب المحتوى.' });
    }
});

router.get('/articles/my', protect, adminOrSuper, async (req, res) => {
    try {
        const articles = await Article.find({
            author: req.user.id,
            contentType: { $ne: 'deck' }
        }).sort({ updatedAt: -1 });
        res.json({ success: true, data: articles });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب محتواك.' });
    }
});

router.get('/articles/:id', async (req, res) => {
    try {
        const param = String(req.params.id || '').trim();
        const query = mongoose.Types.ObjectId.isValid(param)
            ? { $or: [{ _id: param }, { slug: param }] }
            : { slug: param };

        const article = await Article.findOne(query);
        if (!article) return res.status(404).json({ success: false, error: 'المحتوى غير موجود.' });
        res.json({ success: true, data: article });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب المحتوى.' });
    }
});

router.put('/articles/:id', protect, adminOrSuper, async (req, res) => {
    try {
        const article = await Article.findById(req.params.id);
        if (!article) return res.status(404).json({ success: false, error: 'المحتوى غير موجود.' });

        const isOwner = article.author && article.author.toString() === req.user.id;
        if (!isOwner && req.user.role !== 'superadmin') {
            return res.status(403).json({ success: false, error: 'لا تملك صلاحية تعديل محتوى لا يخصك.' });
        }

        const {
            articleTitle,
            articleExcerpt,
            category,
            tags,
            status,
            sections,
            contentType,
            studioType,
            courseBlueprint,
            authorId
        } = req.body;

        const cleanTags = Array.isArray(tags)
            ? tags
            : String(tags || '').split(',').map(t => t.trim()).filter(Boolean);

        article.articleTitle = articleTitle || article.articleTitle;
        article.articleExcerpt = articleExcerpt || article.articleExcerpt;
        article.category = category || article.category;
        article.tags = cleanTags;
        if (status) article.status = status;
        if (contentType) article.contentType = contentType;
        if (studioType) article.studioType = studioType;
        if (courseBlueprint !== undefined) article.courseBlueprint = courseBlueprint;

        if (Array.isArray(sections)) {
            article.sections = sections;
            article.readingTime = calculateReadingTime(sections);
        }

        if (req.user.role === 'superadmin' && authorId !== undefined) {
            const resolved = await resolveAuthorAttribution({
                authorId,
                fallbackAuthorName: 'XERIV AutoFactory'
            });
            article.author = resolved.author;
            article.authorId = authorId || 'autofactory';
            article.authorName = resolved.authorName;
        }

        article.updatedAt = Date.now();
        await article.save();

        const actor = await User.findById(req.user.id);
        await AuditLog.create({
            actorName: actor?.fullName || 'Admin',
            actorRole: req.user.role,
            action: `تعديل محتوى (المؤلف: ${article.authorName})`,
            target: article.articleTitle
        });

        res.json({ success: true, data: article });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر تحديث المحتوى.' });
    }
});

router.delete('/articles/:id', protect, adminOrSuper, async (req, res) => {
    try {
        const article = await Article.findById(req.params.id);
        if (!article) return res.status(404).json({ success: false, error: 'المحتوى غير موجود.' });

        const isOwner = article.author && article.author.toString() === req.user.id;
        if (!isOwner && req.user.role !== 'superadmin') {
            return res.status(403).json({ success: false, error: 'لا تملك صلاحية حذف محتوى لم تقم بنشره.' });
        }

        const title = article.articleTitle;
        await article.deleteOne();

        const actor = await User.findById(req.user.id);
        await AuditLog.create({
            actorName: actor?.fullName || 'Admin',
            actorRole: req.user.role,
            action: 'حذف محتوى',
            target: title
        });

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر حذف المحتوى.' });
    }
});

// ==========================================
// 💻 مسارات الأنظمة والبرمجيات (Systems)
// ==========================================

router.get('/systems', async (req, res) => {
    try {
        const systems = await System.find().sort({ createdAt: -1 });
        res.json({ success: true, data: systems });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب الأنظمة.' });
    }
});

router.get('/systems/my', protect, adminOrSuper, async (req, res) => {
    try {
        const systems = await System.find({ author: req.user.id }).sort({ createdAt: -1 });
        res.json({ success: true, data: systems });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب أنظمتك.' });
    }
});

router.post('/systems', protect, adminOrSuper, async (req, res) => {
    try {
        const { title, category, desc, results, tech, iconType } = req.body;
        if (!title || !category || !desc || !results) {
            return res.status(400).json({ success: false, error: 'يرجى ملء جميع حقول النظام.' });
        }

        const authorUser = await User.findById(req.user.id);
        const newSystem = await System.create({
            title,
            category,
            desc,
            results,
            tech: Array.isArray(tech) ? tech : String(tech || '').split(',').map(t => t.trim()).filter(Boolean),
            iconType: iconType || 'erp',
            author: req.user.id,
            authorName: authorUser ? authorUser.fullName : 'XERIV Engineer'
        });

        await AuditLog.create({
            actorName: authorUser?.fullName || 'Admin',
            actorRole: req.user.role,
            action: 'إطلاق نظام برمجي',
            target: newSystem.title
        });

        res.status(201).json({ success: true, data: newSystem });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر إضافة النظام.' });
    }
});

router.put('/systems/:id', protect, adminOrSuper, async (req, res) => {
    try {
        const system = await System.findById(req.params.id);
        if (!system) return res.status(404).json({ success: false, error: 'النظام غير موجود.' });

        const isOwner = system.author && system.author.toString() === req.user.id;
        if (!isOwner && req.user.role !== 'superadmin') {
            return res.status(403).json({ success: false, error: 'لا تملك صلاحية تعديل هذا البرنامج.' });
        }

        const { title, category, desc, results, tech, iconType } = req.body;
        system.title = title || system.title;
        system.category = category || system.category;
        system.desc = desc || system.desc;
        system.results = results || system.results;
        if (iconType) system.iconType = iconType;
        if (tech !== undefined) {
            system.tech = Array.isArray(tech) ? tech : String(tech).split(',').map(t => t.trim()).filter(Boolean);
        }

        await system.save();

        const actor = await User.findById(req.user.id);
        await AuditLog.create({
            actorName: actor?.fullName || 'Admin',
            actorRole: req.user.role,
            action: 'تحديث نظام برمجي',
            target: system.title
        });

        res.json({ success: true, data: system });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر تحديث النظام.' });
    }
});

router.delete('/systems/:id', protect, adminOrSuper, async (req, res) => {
    try {
        const system = await System.findById(req.params.id);
        if (!system) return res.status(404).json({ success: false, error: 'النظام غير موجود.' });

        const isOwner = system.author && system.author.toString() === req.user.id;
        if (!isOwner && req.user.role !== 'superadmin') {
            return res.status(403).json({ success: false, error: 'لا تملك صلاحية حذف برنامج لم تقم بنشره.' });
        }

        const sysTitle = system.title;
        await system.deleteOne();

        const actor = await User.findById(req.user.id);
        await AuditLog.create({
            actorName: actor?.fullName || 'Admin',
            actorRole: req.user.role,
            action: 'حذف نظام برمجي',
            target: sysTitle
        });

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر حذف النظام.' });
    }
});

// ==========================================
// 🎓 مسارات الكورسات التطبيقية والأدلة البصرية (XERIV Mastery Courses & Decks)
// ==========================================

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const buildDeckSlug = (rawSlug, title) => {
    const base = String(rawSlug || title || 'xeriv-course')
        .trim()
        .toLowerCase()
        .replace(/[^\u0600-\u06FFa-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-+|-+$/g, '');

    if (rawSlug && String(rawSlug).trim() && base) return base;
    const suffix = Math.floor(10000 + Math.random() * 90000);
    return `${base || 'course'}-${suffix}`;
};

const mapModuleToSlideDeepDive = (mod, fallbackSubtitle = '') => {
    if (!mod) return null;
    const steps = Array.isArray(mod.stepByStepExecution)
        ? mod.stepByStepExecution.map((st) =>
              typeof st === 'string'
                  ? st
                  : `${st.title ? `${st.title}: ` : ''}${st.instruction || ''}`
          )
        : [];

    return {
        deepExplanation:
            mod.zeroToHeroConcept?.simpleExplanation || mod.goal || mod.deliverableSummary || '',
        realWorldScenario:
            mod.zeroToHeroConcept?.realWorldAnalogy || fallbackSubtitle || '',
        actionableSteps: steps,
        blueprintTitle:
            mod.practicalAsset?.filename || mod.practicalAsset?.title || mod.title || '',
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
    const safeImages = Array.isArray(obj.images) ? obj.images.filter(Boolean) : [];
    const resolvedCoverImage =
        obj.coverImage ||
        resolvedCourse?.hero?.coverImage ||
        safeImages[0] ||
        '';

    return {
        ...obj,
        _id: obj._id,
        id: obj._id,
        contentType: 'deck',
        title: obj.articleTitle || obj.title || resolvedCourse?.hero?.title || obj.topic || 'كورس تطبيقي',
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
        rawParam = decodeURIComponent(rawParam);
    } catch (_) {}

    const orConditions = [
        { slug: rawParam },
        { slug: { $regex: new RegExp(`^${escapeRegex(rawParam)}$`, 'i') } }
    ];

    if (mongoose.Types.ObjectId.isValid(rawParam)) {
        orConditions.unshift({ _id: rawParam });
    }

    const tailMatch = rawParam.match(/([a-z0-9-]+-\d+)$/i) || rawParam.match(/(-\d+)$/);
    if (tailMatch && tailMatch[1]) {
        orConditions.push({
            slug: { $regex: new RegExp(`${escapeRegex(tailMatch[1])}$`, 'i') }
        });
    }

    const baseSlug = rawParam.replace(/-\d+$/, '');
    if (baseSlug) {
        orConditions.push({
            slug: { $regex: new RegExp(`^${escapeRegex(baseSlug)}(-\\d+)?$`, 'i') }
        });

        const titlePattern = baseSlug
            .split('-')
            .filter(Boolean)
            .map(escapeRegex)
            .join('\\s+');

        if (titlePattern) {
            const titleRegex = new RegExp(titlePattern, 'i');
            orConditions.push(
                { articleTitle: titleRegex },
                { title: titleRegex },
                { topic: titleRegex }
            );
        }
    }

    if (Deck) {
        try {
            const fromDeck = await Deck.findOne({ $or: orConditions }).sort({ createdAt: -1 }).lean();
            if (fromDeck) return { doc: fromDeck, model: Deck, rawParam };
        } catch (_) {}
    }

    const fromArticle = await Article.findOne({ contentType: 'deck', $or: orConditions })
        .sort({ createdAt: -1 })
        .lean();

    if (fromArticle) return { doc: fromArticle, model: Article, rawParam };

    return { doc: null, model: null, rawParam };
};

// 1. جلب جميع الكورسات والأدلة التطبيقية المنشورة
router.get('/decks', async (req, res) => {
    try {
        let fromDecks = [];
        if (Deck) {
            try {
                fromDecks = await Deck.find({ status: { $ne: 'draft' } })
                    .sort({ isFeatured: -1, createdAt: -1 })
                    .limit(50)
                    .lean();
            } catch (_) {
                fromDecks = [];
            }
        }

        const fromArticles = await Article.find({
            contentType: 'deck',
            status: { $ne: 'draft' }
        })
            .sort({ isFeatured: -1, createdAt: -1 })
            .limit(50)
            .lean();

        const mergedMap = new Map();
        [...fromDecks, ...fromArticles].forEach((item) => {
            mergedMap.set(String(item._id), formatDeckResponse(item));
        });

        res.json({
            success: true,
            data: Array.from(mergedMap.values())
        });
    } catch (error) {
        console.error('❌ خطأ في جلب الكورسات والأدلة التطبيقية:', error);
        res.status(500).json({ success: false, error: 'تعذر جلب الكورسات التطبيقية.' });
    }
});

// 2. جلب الكورسات التطبيقية الخاصة بالمؤلف الحالي (للوحة الأدمن والاستوديو)
router.get('/decks/my', protect, adminOrSuper, async (req, res) => {
    try {
        let fromDecks = [];
        if (Deck) {
            try {
                fromDecks = await Deck.find({ author: req.user.id })
                    .sort({ updatedAt: -1, createdAt: -1 })
                    .lean();
            } catch (_) {
                fromDecks = [];
            }
        }

        const fromArticles = await Article.find({
            author: req.user.id,
            contentType: 'deck'
        })
            .sort({ updatedAt: -1, createdAt: -1 })
            .lean();

        const mergedMap = new Map();
        [...fromDecks, ...fromArticles].forEach((item) => {
            mergedMap.set(String(item._id), formatDeckResponse(item));
        });

        res.json({
            success: true,
            data: Array.from(mergedMap.values())
        });
    } catch (error) {
        console.error('❌ خطأ في جلب كورساتك التطبيقية:', error);
        res.status(500).json({ success: false, error: 'تعذر جلب كورساتك التطبيقية.' });
    }
});

// 3. استقبال ونشر كورس تطبيقي متكامل (من الاستوديو أو جسر AutoFactory)
router.post('/decks', async (req, res) => {
    try {
        const {
            title,
            articleTitle,
            sourceTitle,
            slug,
            excerpt,
            articleExcerpt,
            topic,
            keyword,
            triggerKeyword,
            caption,
            category,
            tags,
            slides,
            images,
            coverImage,
            course,
            courseMode,
            strategyType,
            blueprint,
            archetype,
            isEnriched,
            enrichedProvider,
            forgeCourseUrl,
            pulseArticleUrl,
            campaignDraft,
            status,
            authorId,
            authorEmail,
            author,
            authorName: customAuthorName
        } = req.body;

        const resolvedCourse =
            course || (blueprint?.version === '2.0-course' || Array.isArray(blueprint?.modules) ? blueprint : null);

        const resolvedTitle =
            title ||
            articleTitle ||
            resolvedCourse?.hero?.title ||
            blueprint?.hero?.title ||
            sourceTitle ||
            topic;

        if (!resolvedTitle) {
            return res.status(400).json({ success: false, error: 'عنوان الكورس أو الدليل مطلوب.' });
        }

        const safeImages = Array.isArray(images) ? images.filter(Boolean) : [];
        const resolvedCoverImage =
            (coverImage ? String(coverImage).trim() : '') ||
            resolvedCourse?.hero?.coverImage ||
            safeImages[0] ||
            '';

        if (resolvedCourse && resolvedCourse.hero && !resolvedCourse.hero.coverImage && resolvedCoverImage) {
            resolvedCourse.hero.coverImage = resolvedCoverImage;
        }

        let safeSlides = Array.isArray(slides) ? slides : [];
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
                        courseModules.find((m) => Number(m.sourceSlideNumber) === Number(slide.slideNumber)) ||
                        courseModules[idx] ||
                        null;

                    if (matchedModule && !slide.deepDive) {
                        return {
                            ...slide,
                            deepDive: mapModuleToSlideDeepDive(matchedModule, resolvedCourse?.hero?.subtitle || '')
                        };
                    }
                    return slide;
                });
            }
        } else if (safeSlides.length === 0 && blueprint && Array.isArray(blueprint.phases)) {
            const arsenal = Array.isArray(blueprint.copyPasteArsenal) ? blueprint.copyPasteArsenal : [];
            safeSlides = blueprint.phases.map((phase, idx) => {
                const tasks = Array.isArray(phase.tasks) ? phase.tasks : [];
                const steps = tasks.map((t) => (typeof t === 'string' ? t : t.title || '')).filter(Boolean);
                const art = arsenal[idx] || null;
                return {
                    title: phase.timeframe ? `${phase.timeframe} — ${phase.title}` : (phase.title || `المرحلة ${idx + 1}`),
                    text: phase.subtitle || phase.summary || phase.description || '',
                    deepDive: {
                        deepExplanation: phase.description || phase.summary || phase.title || '',
                        realWorldScenario: blueprint.hero?.subtitle || '',
                        actionableSteps: steps,
                        blueprintTitle: art?.title || '',
                        blueprintCode: art?.code || art?.prompt || art?.template || art?.content || '',
                        proPitfall: phase.pitfall || ''
                    }
                };
            });
        }

        if (safeImages.length === 0 && safeSlides.length === 0 && !resolvedCourse && !blueprint && !resolvedCoverImage) {
            return res.status(400).json({
                success: false,
                error: 'بيانات الكورس ناقصة: يجب توفير وحدات الكورس (course) أو الشرائح (slides).'
            });
        }

        const resolvedSlug = buildDeckSlug(slug, resolvedTitle);
        const resolvedKeyword =
            triggerKeyword ||
            keyword ||
            resolvedCourse?.hero?.keyword ||
            resolvedCourse?.keyword ||
            blueprint?.hero?.keyword ||
            'XERIV';

        const resolvedCourseMode =
            courseMode ||
            resolvedCourse?.courseMode ||
            archetype ||
            blueprint?.archetype ||
            'build_track';

        const resolvedStrategyType =
            strategyType || resolvedCourse?.strategyType || 'custom';

        const resolvedTargetOutcome =
            resolvedCourse?.hero?.targetOutcome || '';

        const incomingAuthorName =
            customAuthorName ||
            (typeof author === 'string' ? author : author?.name) ||
            'غربي محمد الشريف';

        let callerUser = null;
        let actorRole = 'automation';

        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            try {
                const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
                if (decoded.role !== 'admin' && decoded.role !== 'superadmin') {
                    return res.status(403).json({ success: false, error: 'غير مصرح لك بنشر الكورسات.' });
                }
                callerUser = await User.findById(decoded.id);
                actorRole = decoded.role;
            } catch {
                return res.status(401).json({ success: false, error: 'توكن غير صالح.' });
            }
        }

        let resolved = { author: null, authorName: incomingAuthorName };
        let assignedBy = incomingAuthorName;

        if (callerUser) {
            assignedBy = getUserDisplayName(callerUser);
            if (actorRole === 'superadmin' && (authorId || authorEmail)) {
                resolved = await resolveAuthorAttribution({
                    authorId,
                    authorEmail,
                    fallbackAuthorName: incomingAuthorName
                });
            } else {
                resolved = { author: callerUser._id, authorName: assignedBy };
            }
        } else {
            resolved = await resolveAuthorAttribution({
                authorId,
                authorEmail,
                fallbackAuthorName: incomingAuthorName
            });
        }

        const cleanTags = Array.isArray(tags)
            ? tags
            : String(tags || '').split(',').map((t) => t.trim()).filter(Boolean);

        const slidesAlreadyEnriched =
            Boolean(isEnriched) ||
            courseModules.length > 0 ||
            (safeSlides.length > 0 &&
                safeSlides.every(
                    (s) =>
                        s?.deepDive &&
                        typeof s.deepDive.deepExplanation === 'string' &&
                        s.deepDive.deepExplanation.length > 5
                ));

        const resolvedExcerpt =
            excerpt ||
            articleExcerpt ||
            resolvedCourse?.hero?.subtitle ||
            blueprint?.hero?.subtitle ||
            caption ||
            topic ||
            'كورس تطبيقي متدرج من الصفر حتى الاحتراف على منصة XERIV';

        const payload = {
            title: resolvedTitle,
            articleTitle: resolvedTitle,
            slug: resolvedSlug,
            excerpt: resolvedExcerpt,
            articleExcerpt: resolvedExcerpt,
            category: category || 'كورسات وأدلة XERIV التطبيقية',
            tags: cleanTags,
            status: status === 'draft' ? 'draft' : 'published',
            contentType: 'deck',
            studioType: 'visual_deck',
            topic: topic || sourceTitle || resolvedKeyword || resolvedTitle,
            triggerKeyword: resolvedKeyword,
            caption: caption || '',
            slides: safeSlides,
            images: safeImages,
            coverImage: resolvedCoverImage,

            course: resolvedCourse,
            courseMode: resolvedCourseMode,
            strategyType: resolvedStrategyType,
            targetOutcome: resolvedTargetOutcome,
            modulesCount: courseModules.length,

            blueprint: blueprint || resolvedCourse || null,
            archetype: resolvedCourseMode,

            isEnriched: slidesAlreadyEnriched,
            enrichedProvider: slidesAlreadyEnriched
                ? enrichedProvider || (courseModules.length > 0 ? 'xeriv-course-compiler-v2' : 'autofactory-blueprint')
                : '',
            enrichedAt: slidesAlreadyEnriched ? new Date() : null,
            forgeCourseUrl: forgeCourseUrl || null,
            pulseArticleUrl: pulseArticleUrl || null,
            campaignDraft: campaignDraft || null,
            author: resolved.author,
            authorId: authorId || 'autofactory',
            authorName: resolved.authorName,
            assignedBy
        };

        let deckDoc = null;
        if (Deck) {
            try {
                deckDoc = await Deck.create(payload);
            } catch (deckErr) {
                console.warn('⚠️ تعذر الحفظ في Deck، جاري الحفظ في Article:', deckErr.message);
            }
        }
        if (!deckDoc) {
            deckDoc = await Article.create(payload);
        }

        try {
            await AuditLog.create({
                actorName: assignedBy,
                actorRole,
                action: `نشر كورس تطبيقي (${resolvedCourseMode}) مسند إلى (${resolved.authorName})`,
                target: resolvedTitle
            });
        } catch (auditErr) {
            console.warn('⚠️ تعذر تسجيل AuditLog:', auditErr.message);
        }

        const formattedDeck = formatDeckResponse(deckDoc);
        console.log(
            `🎓 تم حفظ [XERIV Course] بنجاح في MongoDB: "${resolvedTitle}" | الوحدات: ${courseModules.length} | ID: ${deckDoc._id}`
        );

        res.status(201).json({
            success: true,
            articleId: deckDoc._id,
            deckId: deckDoc._id,
            slug: resolvedSlug,
            deck: formattedDeck,
            data: formattedDeck,
            deckUrl: `http://localhost:5173/decks/${deckDoc._id}`,
            publicUrl: `http://localhost:5173/decks/${deckDoc._id}`
        });
    } catch (error) {
        console.error('❌ خطأ في حفظ الكورس التطبيقي:', error);
        res.status(500).json({ success: false, error: error.message || 'تعذر حفظ الكورس التطبيقي.' });
    }
});

// 4. جلب كورس أو دليل بصري واحد (يجب أن يأتي بعد /decks/my)
router.get('/decks/:id', async (req, res) => {
    try {
        const { doc, rawParam } = await findDeckDocument(req.params.id);

        if (!doc) {
            console.warn(`⚠️ [404 Course/Deck Not Found] Param: "${rawParam}"`);
            return res.status(404).json({
                success: false,
                error: `الكورس أو الدليل غير موجود: ${rawParam}`
            });
        }

        res.json({ success: true, data: formatDeckResponse(doc) });
    } catch (error) {
        console.error('❌ خطأ في جلب تفاصيل الكورس:', error);
        res.status(500).json({ success: false, error: 'تعذر جلب تفاصيل الكورس.' });
    }
});

// 5. تعديل كورس تطبيقي أو دليل بصري بالكامل (من الاستوديو أو لوحة السوبر أدمن)
router.put('/decks/:id', protect, adminOrSuper, async (req, res) => {
    try {
        const { doc, model, rawParam } = await findDeckDocument(req.params.id);
        if (!doc || !model) {
            return res.status(404).json({ success: false, error: `الكورس أو الدليل غير موجود: ${rawParam}` });
        }

        const isOwner = doc.author && String(doc.author) === String(req.user.id);
        if (!isOwner && req.user.role !== 'superadmin') {
            return res.status(403).json({ success: false, error: 'لا تملك صلاحية تعديل كورس لا يخصك.' });
        }

        const {
            title,
            articleTitle,
            excerpt,
            articleExcerpt,
            category,
            tags,
            status,
            topic,
            keyword,
            triggerKeyword,
            caption,
            slides,
            images,
            coverImage,
            course,
            courseMode,
            strategyType,
            targetOutcome,
            blueprint,
            forgeCourseUrl,
            pulseArticleUrl,
            campaignDraft,
            authorId,
            authorEmail,
            authorName: customAuthorName
        } = req.body;

        const resolvedCourse =
            course !== undefined
                ? course
                : blueprint !== undefined && (blueprint?.version === '2.0-course' || Array.isArray(blueprint?.modules))
                ? blueprint
                : doc.course || (doc.blueprint?.version === '2.0-course' ? doc.blueprint : null);

        const courseModules = Array.isArray(resolvedCourse?.modules) ? resolvedCourse.modules : [];

        const resolvedTitle =
            title ||
            articleTitle ||
            resolvedCourse?.hero?.title ||
            doc.articleTitle ||
            doc.title;

        const resolvedExcerpt =
            excerpt !== undefined
                ? excerpt
                : articleExcerpt !== undefined
                ? articleExcerpt
                : resolvedCourse?.hero?.subtitle || doc.articleExcerpt || doc.excerpt || '';

        const resolvedKeyword =
            triggerKeyword ||
            keyword ||
            resolvedCourse?.hero?.keyword ||
            doc.triggerKeyword ||
            'XERIV';

        const resolvedCourseMode =
            courseMode || resolvedCourse?.courseMode || doc.courseMode || 'build_track';

        const resolvedStrategyType =
            strategyType || resolvedCourse?.strategyType || doc.strategyType || 'custom';

        const resolvedTargetOutcome =
            targetOutcome !== undefined
                ? targetOutcome
                : resolvedCourse?.hero?.targetOutcome || doc.targetOutcome || '';

        const safeImages = Array.isArray(images)
            ? images.filter(Boolean)
            : Array.isArray(doc.images)
            ? doc.images.filter(Boolean)
            : [];

        const resolvedCoverImage =
            coverImage !== undefined
                ? String(coverImage || '').trim()
                : resolvedCourse?.hero?.coverImage ||
                  doc.coverImage ||
                  safeImages[0] ||
                  '';

        if (resolvedCourse && resolvedCourse.hero && !resolvedCourse.hero.coverImage && resolvedCoverImage) {
            resolvedCourse.hero.coverImage = resolvedCoverImage;
        }

        let safeSlides = Array.isArray(slides) ? slides : Array.isArray(doc.slides) ? doc.slides : [];
        if (courseModules.length > 0) {
            if (Array.isArray(slides) && slides.length > 0) {
                safeSlides = slides.map((slide, idx) => {
                    const matchedModule =
                        courseModules.find((m) => Number(m.sourceSlideNumber) === Number(slide.slideNumber)) ||
                        courseModules[idx] ||
                        null;
                    if (matchedModule) {
                        return {
                            ...slide,
                            title: slide.title || matchedModule.title,
                            text: slide.text || matchedModule.goal || matchedModule.deliverableSummary || '',
                            deepDive: slide.deepDive || mapModuleToSlideDeepDive(matchedModule, resolvedExcerpt)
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

        const cleanTags =
            tags !== undefined
                ? Array.isArray(tags)
                    ? tags
                    : String(tags || '').split(',').map((t) => t.trim()).filter(Boolean)
                : doc.tags || [];

        const updatePayload = {
            title: resolvedTitle,
            articleTitle: resolvedTitle,
            excerpt: resolvedExcerpt,
            articleExcerpt: resolvedExcerpt,
            category: category || doc.category || 'كورسات وأدلة XERIV التطبيقية',
            tags: cleanTags,
            status: status || doc.status || 'published',
            topic: topic || resolvedTitle,
            triggerKeyword: resolvedKeyword,
            caption: caption !== undefined ? caption : doc.caption || '',
            slides: safeSlides,
            images: safeImages,
            coverImage: resolvedCoverImage,
            course: resolvedCourse,
            courseMode: resolvedCourseMode,
            strategyType: resolvedStrategyType,
            targetOutcome: resolvedTargetOutcome,
            modulesCount: courseModules.length,
            blueprint: blueprint !== undefined ? blueprint : resolvedCourse,
            archetype: resolvedCourseMode,
            isEnriched: courseModules.length > 0 ? true : doc.isEnriched,
            updatedAt: new Date()
        };

        if (forgeCourseUrl !== undefined) updatePayload.forgeCourseUrl = forgeCourseUrl;
        if (pulseArticleUrl !== undefined) updatePayload.pulseArticleUrl = pulseArticleUrl;
        if (campaignDraft !== undefined) updatePayload.campaignDraft = campaignDraft;

        if (req.user.role === 'superadmin' && (authorId !== undefined || authorEmail !== undefined)) {
            const resolvedAuth = await resolveAuthorAttribution({
                authorId,
                authorEmail,
                fallbackAuthorName: customAuthorName || doc.authorName || 'XERIV AutoFactory'
            });
            updatePayload.author = resolvedAuth.author;
            updatePayload.authorId = authorId || 'autofactory';
            updatePayload.authorName = resolvedAuth.authorName;
        }

        const updatedDoc = await model
            .findByIdAndUpdate(doc._id, { $set: updatePayload }, { new: true, strict: false })
            .lean();

        const actor = await User.findById(req.user.id);
        await AuditLog.create({
            actorName: getUserDisplayName(actor) || 'Admin',
            actorRole: req.user.role,
            action: `تعديل كورس تطبيقي (المؤلف: ${updatePayload.authorName || doc.authorName})`,
            target: resolvedTitle
        });

        res.json({ success: true, data: formatDeckResponse(updatedDoc) });
    } catch (error) {
        console.error('❌ خطأ في تحديث الكورس التطبيقي:', error);
        res.status(500).json({ success: false, error: error.message || 'تعذر تحديث الكورس التطبيقي.' });
    }
});

// 6. حذف كورس تطبيقي أو دليل بصري
router.delete('/decks/:id', protect, adminOrSuper, async (req, res) => {
    try {
        const { doc, model, rawParam } = await findDeckDocument(req.params.id);
        if (!doc || !model) {
            return res.status(404).json({ success: false, error: `الكورس أو الدليل غير موجود: ${rawParam}` });
        }

        const isOwner = doc.author && String(doc.author) === String(req.user.id);
        if (!isOwner && req.user.role !== 'superadmin') {
            return res.status(403).json({ success: false, error: 'لا تملك صلاحية حذف كورس لم تقم بنشره.' });
        }

        const targetTitle = doc.articleTitle || doc.title || 'كورس تطبيقي';
        await model.findByIdAndDelete(doc._id);

        const actor = await User.findById(req.user.id);
        await AuditLog.create({
            actorName: getUserDisplayName(actor) || 'Admin',
            actorRole: req.user.role,
            action: 'حذف كورس تطبيقي',
            target: targetTitle
        });

        res.json({ success: true });
    } catch (error) {
        console.error('❌ خطأ في حذف الكورس التطبيقي:', error);
        res.status(500).json({ success: false, error: 'تعذر حذف الكورس التطبيقي.' });
    }
});

// 7. تعميق الشرائح القديمة أو إعادة التوليد بالذكاء الاصطناعي
const activeEnrichments = new Map();

router.post('/decks/:id/enrich', async (req, res) => {
    try {
        const force = Boolean(req.body?.force);
        const { doc, model, rawParam } = await findDeckDocument(req.params.id);

        if (!doc || !model) {
            return res.status(404).json({ success: false, error: `الدليل غير موجود: ${rawParam}` });
        }

        if (doc.course && Array.isArray(doc.course.modules) && doc.course.modules.length > 0 && !force) {
            return res.json({ success: true, cached: true, data: formatDeckResponse(doc) });
        }

        const existingSlides = Array.isArray(doc.slides) ? doc.slides : [];
        if (existingSlides.length === 0) {
            return res.status(400).json({ success: false, error: 'لا توجد نصوص شرائح (slides) لتعميقها.' });
        }

        const alreadyEnriched = existingSlides.every(
            (s) => s?.deepDive && typeof s.deepDive.deepExplanation === 'string' && s.deepDive.deepExplanation.length > 10
        );

        if (alreadyEnriched && !force) {
            return res.json({ success: true, cached: true, data: formatDeckResponse(doc) });
        }

        const lockKey = String(doc._id);
        if (activeEnrichments.has(lockKey)) {
            const sharedResult = await activeEnrichments.get(lockKey);
            return res.json(sharedResult);
        }

        const enrichmentPromise = (async () => {
            const { enrichedSlides, provider } = await enrichDeckSlides({
                title: doc.articleTitle || doc.title || doc.topic,
                topic: doc.topic,
                category: doc.category,
                excerpt: doc.articleExcerpt || doc.excerpt || doc.caption,
                slides: existingSlides
            });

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
                    { new: true, strict: false }
                )
                .lean();

            console.log(`🧠 [Deck Enriched] "${doc.articleTitle || doc.title}" | Provider: ${provider}`);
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
        console.error('❌ خطأ في المسار التوليدي لتعميق الشرائح:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'تعذر توليد التفاصيل الهندسية للشرائح.'
        });
    }
});

module.exports = router;