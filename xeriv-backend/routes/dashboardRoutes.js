const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const Article = require('../models/Article');
const System = require('../models/System');
const { protect } = require('../middleware/authMiddleware');

let Deck = null;
try {
    Deck = require('../models/Deck');
} catch (_) {
    Deck = null;
}

const router = express.Router();

// جميع مسارات لوحة العميل محمية بالتوكن
router.use(protect);

// ========================= Helpers =========================

const MAX_SYNC_READ_IDS = 200;
const MAX_SYNC_PROGRESS_ITEMS = 50;
const MAX_MODULES_LIMIT = 200;
const SAFE_ITEM_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;

const normalizeKey = (val) => String(val || '').trim().toLowerCase();

const cleanText = (val) => String(val || '').replace(/\*/g, '').trim();

const normalizeTags = (tags) => {
    if (!Array.isArray(tags)) return [];
    const seen = new Set();
    const out = [];
    for (const tag of tags) {
        const clean = String(tag || '').trim();
        if (!clean) continue;
        const lower = clean.toLowerCase();
        if (seen.has(lower)) continue;
        seen.add(lower);
        out.push(clean);
    }
    return out;
};

const estimateReadMinutes = (doc, sectionsCount = 0) => {
    const rawRt = Number(doc?.readingTime);
    if (Number.isFinite(rawRt) && rawRt > 0) return Math.round(rawRt);
    if (sectionsCount > 0) return Math.max(4, sectionsCount * 2);
    const excerptLen = String(doc?.articleExcerpt || doc?.excerpt || '').length;
    return excerptLen > 180 ? 7 : 5;
};

const sanitizeModuleIndexes = (rawIndexes, totalModules = 0) => {
    if (!Array.isArray(rawIndexes)) return [];
    const unique = new Set();
    for (const val of rawIndexes) {
        const num = Number(val);
        if (!Number.isInteger(num) || num < 0) continue;
        if (totalModules > 0 && num >= totalModules) continue;
        unique.add(num);
        if (unique.size >= MAX_MODULES_LIMIT) break;
    }
    return Array.from(unique).sort((a, b) => a - b);
};

const computeProgressPercent = (completedModules, totalModules) => {
    if (!totalModules || totalModules <= 0) return 0;
    return Math.min(100, Math.round((completedModules.length / totalModules) * 100));
};

const ensureActiveUser = async (userId, selectStr = 'isActive') => {
    const userDoc = await User.findById(userId).select(selectStr);
    if (!userDoc || userDoc.isActive === false) {
        return {
            ok: false,
            status: 403,
            error: 'الحساب غير متاح أو تم تعليقه من قبل الإدارة.'
        };
    }
    return { ok: true, userDoc };
};

const pulseFilter = {
    status: { $ne: 'draft' },
    contentType: { $nin: ['crash_course', 'deck'] },
    studioType: { $nin: ['business_saas', 'roadmap_steps'] }
};

const crashCourseFilter = {
    status: { $ne: 'draft' },
    $or: [
        { contentType: 'crash_course' },
        { studioType: { $in: ['business_saas', 'roadmap_steps'] } }
    ]
};

const mapLicenseWithSystem = (lic, systemsByTitle) => {
    const raw = lic && lic.toObject ? lic.toObject() : lic;
    const matched = systemsByTitle.get(normalizeKey(raw?.systemName)) || null;

    return {
        _id: raw?._id,
        systemName: raw?.systemName || 'نظام XERIV',
        licenseKey: raw?.licenseKey || '',
        status: raw?.status === 'suspended' ? 'suspended' : 'active',
        issuedAt: raw?.issuedAt || null,
        matchedSystem: matched
            ? {
                  _id: matched._id,
                  title: matched.title,
                  category: matched.category,
                  desc: matched.desc,
                  results: matched.results,
                  tech: Array.isArray(matched.tech) ? matched.tech : [],
                  iconType: matched.iconType || 'erp'
              }
            : null
    };
};

// استخراج قائمة خفيفة من الوحدات بدون نقل نصوص الدروس الضخمة
const extractCourseModules = (doc) => {
    const bp = doc?.courseBlueprint && typeof doc.courseBlueprint === 'object' ? doc.courseBlueprint : {};
    const rawModules = Array.isArray(bp.modules) ? bp.modules : [];

    if (rawModules.length > 0) {
        return rawModules.slice(0, MAX_MODULES_LIMIT).map((mod, idx) => ({
            index: idx,
            title: cleanText(mod?.title || mod?.heading || mod?.name || `الوحدة ${idx + 1}`),
            duration: mod?.duration || mod?.estimatedTime || ''
        }));
    }

    const sections = Array.isArray(doc?.sections) ? doc.sections : [];
    const count = Math.max(1, (sections.length || 2) - 2);
    const slicedSections = sections.length > 2 ? sections.slice(1, sections.length - 1) : sections;

    return Array.from({ length: Math.min(count, MAX_MODULES_LIMIT) }, (_, idx) => {
        const sec = slicedSections[idx];
        return {
            index: idx,
            title: cleanText(sec?.title || sec?.heading || sec?.subTitle || `الوحدة ${idx + 1}`),
            duration: ''
        };
    });
};

const normalizeCourseDoc = (doc) => {
    const bp = doc?.courseBlueprint && typeof doc.courseBlueprint === 'object' ? doc.courseBlueprint : {};
    const modules = extractCourseModules(doc);
    const studioType = doc?.studioType === 'business_saas' ? 'business_saas' : 'roadmap_steps';

    return {
        _id: String(doc._id),
        slug: doc.slug || '',
        aliases: [String(doc._id), doc.slug].filter(Boolean),
        source: 'forge',
        itemType: 'course',
        subtype: studioType,
        studioType,
        isCourse: true,
        title: cleanText(bp.courseTitle || doc.articleTitle || doc.title || 'كراش كورس تطبيقي'),
        excerpt: cleanText(bp.courseSubtitle || doc.articleExcerpt || doc.excerpt || ''),
        category: cleanText(doc.category || (studioType === 'business_saas' ? 'هندسة الأرباح والـ SaaS' : 'خرائط التنفيذ التقنية')),
        coverImage: bp.coverImage || doc.coverImage || doc.heroImage || '',
        difficulty: cleanText(bp.difficulty || 'مستوى تطبيقي متقدم'),
        estimatedDuration: cleanText(bp.estimatedDuration || '45 دقيقة'),
        authorName: cleanText(doc.authorName || 'XERIV Forge'),
        triggerKeyword: '',
        targetOutcome: cleanText(bp.targetOutcome || ''),
        modulesCount: modules.length,
        modules,
        slideCount: modules.length,
        views: Number(doc.views) || 0,
        isFeatured: Boolean(doc.isFeatured),
        createdAt: doc.publishedAt || doc.createdAt || null,
        url: `/forge/${doc._id}`
    };
};

const extractDeckModules = (doc) => {
    const courseObj =
        doc?.course && Array.isArray(doc.course.modules) && doc.course.modules.length > 0
            ? doc.course
            : doc?.blueprint && Array.isArray(doc.blueprint.modules) && doc.blueprint.modules.length > 0
            ? doc.blueprint
            : null;

    if (!courseObj) return { isCourse: false, courseObj: null, modules: [] };

    const modules = courseObj.modules.slice(0, MAX_MODULES_LIMIT).map((mod, idx) => ({
        index: idx,
        title: cleanText(mod?.title || mod?.heading || mod?.name || `الوحدة ${idx + 1}`),
        duration: mod?.duration || mod?.estimatedTime || ''
    }));

    return { isCourse: true, courseObj, modules };
};

const normalizeDeckDoc = (doc) => {
    const { isCourse, courseObj, modules } = extractDeckModules(doc);
    const safeImages = Array.isArray(doc?.images) ? doc.images.filter(Boolean) : [];
    const safeSlides = Array.isArray(doc?.slides) ? doc.slides : [];
    const idStr = String(doc._id);
    const slugStr = doc.slug ? String(doc.slug).trim() : '';

    const coverCandidates = [doc.coverImage, courseObj?.hero?.coverImage, safeImages[0]].filter(
        (u) => typeof u === 'string' && u.trim() && !u.includes('localhost:5000') && !u.includes('127.0.0.1:5000')
    );

    const slideCount = Math.max(modules.length, safeImages.length, safeSlides.length);

    return {
        _id: idStr,
        slug: slugStr,
        aliases: Array.from(new Set([idStr, slugStr].filter(Boolean))),
        source: 'decks',
        itemType: 'deck',
        subtype: isCourse ? 'deck_course' : 'visual_deck',
        studioType: doc.studioType || 'visual_deck',
        isCourse,
        title: cleanText(
            (isCourse ? courseObj?.hero?.title : null) ||
                doc.title ||
                doc.articleTitle ||
                doc.topic ||
                'كورس ودليل بصري'
        ),
        excerpt: cleanText(
            (isCourse ? courseObj?.hero?.subtitle : null) ||
                doc.excerpt ||
                doc.articleExcerpt ||
                doc.caption ||
                ''
        ),
        category: cleanText(doc.category || 'أدلة التنفيذ البصرية'),
        coverImage: coverCandidates[0] || '',
        difficulty: '',
        estimatedDuration: '',
        authorName: cleanText(doc.authorName || 'XERIV Academy'),
        triggerKeyword: cleanText(doc.triggerKeyword || ''),
        targetOutcome: cleanText(
            (isCourse ? courseObj?.hero?.targetOutcome : null) || doc.targetOutcome || ''
        ),
        modulesCount: modules.length,
        modules,
        slideCount,
        views: Number(doc.views) || 0,
        isFeatured: Boolean(doc.isFeatured),
        createdAt: doc.publishedAt || doc.createdAt || null,
        url: `/decks/${idStr}`
    };
};

// جلب كل عناصر Pulse مع حساب sectionsCount بأداء عالٍ دون سحب محتوى الفقرات
const loadPulseArticlesLean = async () => {
    const docs = await Article.aggregate([
        { $match: pulseFilter },
        {
            $project: {
                articleTitle: 1,
                title: 1,
                articleExcerpt: 1,
                excerpt: 1,
                category: 1,
                tags: 1,
                readingTime: 1,
                views: 1,
                isFeatured: 1,
                createdAt: 1,
                publishedAt: 1,
                slug: 1,
                authorName: 1,
                contentType: 1,
                sectionsCount: {
                    $cond: [{ $isArray: '$sections' }, { $size: '$sections' }, 0]
                }
            }
        },
        { $sort: { isFeatured: -1, createdAt: -1 } },
        { $limit: 200 }
    ]);

    return docs.map((doc) => ({
        ...doc,
        _id: String(doc._id),
        category: cleanText(doc.category || 'Engineering'),
        tags: normalizeTags(doc.tags),
        readingTime: estimateReadMinutes(doc, doc.sectionsCount || 0),
        views: Number(doc.views) || 0,
        createdAt: doc.publishedAt || doc.createdAt || null
    }));
};

const loadMergedDecks = async (limit = 100) => {
    const deckProjection =
        'title articleTitle slug topic triggerKeyword targetOutcome excerpt articleExcerpt caption category coverImage images slides course blueprint views isFeatured publishedAt createdAt authorName studioType';

    const [fromDeckModel, fromArticleModel] = await Promise.all([
        Deck
            ? Deck.find({ status: { $ne: 'draft' } })
                  .select(deckProjection)
                  .sort({ isFeatured: -1, createdAt: -1 })
                  .limit(limit)
                  .lean()
                  .catch(() => [])
            : Promise.resolve([]),
        Article.find({ contentType: 'deck', status: { $ne: 'draft' } })
            .select(deckProjection)
            .sort({ isFeatured: -1, createdAt: -1 })
            .limit(limit)
            .lean()
    ]);

    // ندمج بالـ slug أولاً لمنع تكرار الدليل نفسه بين Deck و Article
    const merged = new Map();
    [...fromDeckModel, ...fromArticleModel].forEach((raw) => {
        const normalized = normalizeDeckDoc(raw);
        const dedupeKey = normalized.slug
            ? `slug:${normalizeKey(normalized.slug)}`
            : `id:${normalized._id}`;

        if (!merged.has(dedupeKey)) {
            merged.set(dedupeKey, normalized);
        } else {
            const existing = merged.get(dedupeKey);
            // نجمع الأسماء البديلة كي يعمل أي معرّف قديم محفوظ في localStorage
            const aliases = Array.from(new Set([...existing.aliases, ...normalized.aliases]));
            const preferNew = normalized.modulesCount > existing.modulesCount || (!existing.coverImage && normalized.coverImage);
            merged.set(
                dedupeKey,
                preferNew ? { ...normalized, aliases } : { ...existing, aliases }
            );
        }
    });

    return Array.from(merged.values()).sort((a, b) => {
        if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
        const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return tB - tA;
    });
};

const loadForgeCourses = async (limit = 100) => {
    const docs = await Article.find(crashCourseFilter)
        .select(
            'articleTitle title articleExcerpt excerpt category coverImage heroImage studioType courseBlueprint sections.title sections.heading sections.subTitle views isFeatured publishedAt createdAt slug authorName'
        )
        .sort({ isFeatured: -1, createdAt: -1 })
        .limit(limit)
        .lean();

    return docs.map(normalizeCourseDoc);
};

// البحث عن عنصر تعلّمي (كورس Forge أو Deck) بأمان عبر _id أو slug
const resolveLearningItem = async (rawItemId) => {
    const key = String(rawItemId || '').trim();
    if (!SAFE_ITEM_ID_RE.test(key)) return null;

    const isObjId = mongoose.Types.ObjectId.isValid(key) && String(new mongoose.Types.ObjectId(key)) === key;
    const selectCourse = 'slug contentType studioType courseBlueprint sections.title sections.heading sections.subTitle course blueprint';

    let doc = null;
    if (isObjId) {
        doc = await Article.findById(key).select(selectCourse).lean();
        if (!doc && Deck) {
            doc = await Deck.findById(key).select(selectCourse).lean().catch(() => null);
        }
    }

    if (!doc) {
        doc = await Article.findOne({ slug: key }).select(selectCourse).lean();
    }
    if (!doc && Deck) {
        doc = await Deck.findOne({ slug: key }).select(selectCourse).lean().catch(() => null);
    }

    if (!doc) return null;

    const isDeck =
        doc.contentType === 'deck' ||
        doc.studioType === 'visual_deck' ||
        Boolean(doc.course?.modules || doc.blueprint?.modules);

    if (isDeck) {
        const normalized = normalizeDeckDoc(doc);
        return {
            canonicalId: normalized._id,
            itemSlug: normalized.slug,
            itemType: 'deck',
            totalModules: normalized.modulesCount
        };
    }

    const normalized = normalizeCourseDoc(doc);
    return {
        canonicalId: normalized._id,
        itemSlug: normalized.slug,
        itemType: 'course',
        totalModules: normalized.modulesCount
    };
};

// تحديث ذرّي لإدخال واحد داخل courseProgress يمنع التكرار عند الطلبات المتزامنة
const upsertCourseProgressEntry = async (userId, entry) => {
    let updated = await User.findOneAndUpdate(
        { _id: userId, 'courseProgress.itemId': entry.itemId },
        { $set: { 'courseProgress.$': entry } },
        { returnDocument: 'after' }
    ).select('courseProgress');

    if (!updated) {
        updated = await User.findOneAndUpdate(
            { _id: userId, 'courseProgress.itemId': { $ne: entry.itemId } },
            { $push: { courseProgress: entry } },
            { returnDocument: 'after' }
        ).select('courseProgress');
    }

    // في حالة سباق نادر جداً بين طلبي إنشاء أوليين لنفس itemId
    if (!updated) {
        updated = await User.findOneAndUpdate(
            { _id: userId, 'courseProgress.itemId': entry.itemId },
            { $set: { 'courseProgress.$': entry } },
            { returnDocument: 'after' }
        ).select('courseProgress');
    }

    return Array.isArray(updated?.courseProgress) ? updated.courseProgress : [];
};

const summarizeAcademyProgress = (allItems, progressList) => {
    const byId = new Map();
    const bySlug = new Map();
    (Array.isArray(progressList) ? progressList : []).forEach((p) => {
        if (p?.itemId) byId.set(String(p.itemId), p);
        if (p?.itemSlug) bySlug.set(String(p.itemSlug), p);
    });

    let startedCount = 0;
    let completedCount = 0;
    let pctSum = 0;
    let resumeItem = null;

    const enriched = allItems.map((item) => {
        const entry =
            byId.get(item._id) ||
            (item.slug ? bySlug.get(item.slug) : null) ||
            item.aliases.map((a) => byId.get(a)).find(Boolean) ||
            null;

        const completedModules = entry
            ? sanitizeModuleIndexes(entry.completedModules, item.modulesCount)
            : [];
        const percent = computeProgressPercent(completedModules, item.modulesCount);
        const isCompleted = item.modulesCount > 0 && percent >= 100;
        const isStarted = completedModules.length > 0;

        if (isStarted) {
            startedCount += 1;
            pctSum += percent;
        }
        if (isCompleted) completedCount += 1;

        const progressObj = {
            completedModules,
            totalModules: item.modulesCount,
            percent,
            isStarted,
            isCompleted,
            lastAccessedAt: entry?.lastAccessedAt || null,
            completedAt: entry?.completedAt || null
        };

        if (isStarted && !isCompleted) {
            const entryTime = entry?.lastAccessedAt ? new Date(entry.lastAccessedAt).getTime() : 0;
            const resumeTime = resumeItem?.progress?.lastAccessedAt
                ? new Date(resumeItem.progress.lastAccessedAt).getTime()
                : -1;
            if (entryTime > resumeTime) {
                resumeItem = { ...item, progress: progressObj };
            }
        }

        return { ...item, progress: progressObj };
    });

    return {
        items: enriched,
        summary: {
            totalItems: enriched.length,
            forgeCoursesCount: enriched.filter((i) => i.source === 'forge').length,
            decksCoursesCount: enriched.filter((i) => i.subtype === 'deck_course').length,
            visualDecksCount: enriched.filter((i) => i.subtype === 'visual_deck').length,
            trackableCount: enriched.filter((i) => i.modulesCount > 0).length,
            startedCount,
            completedCount,
            avgProgress: startedCount > 0 ? Math.round(pctSum / startedCount) : 0,
            resumeItem: resumeItem
                ? {
                      _id: resumeItem._id,
                      title: resumeItem.title,
                      url: resumeItem.url,
                      source: resumeItem.source,
                      percent: resumeItem.progress.percent,
                      completedCount: resumeItem.progress.completedModules.length,
                      totalModules: resumeItem.modulesCount
                  }
                : null
        }
    };
};

// ========================= Routes =========================

// 1. النظرة الشاملة الموحدة للداشبورد (الخطوة 2 + إثراء الخطوة 3)
router.get('/overview', async (req, res) => {
    try {
const userDoc = await User.findById(req.user.id).populate({
    path: 'savedArticles',
    select:
        'articleTitle title articleExcerpt excerpt category tags readingTime contentType views createdAt publishedAt slug status authorName'
});

        if (!userDoc || userDoc.isActive === false) {
            return res.status(403).json({
                success: false,
                error: 'الحساب غير متاح أو تم تعليقه من قبل الإدارة.'
            });
        }

        const [systems, pulseArticles, forgeCourses, mergedDecks] = await Promise.all([
            System.find().sort({ createdAt: -1 }).lean(),
            loadPulseArticlesLean(),
            loadForgeCourses(100),
            loadMergedDecks(100)
        ]);

        const systemsByTitle = new Map(
            systems.map((sys) => [normalizeKey(sys.title), sys])
        );

        const enrichedLicenses = (userDoc.licenses || []).map((lic) =>
            mapLicenseWithSystem(lic, systemsByTitle)
        );

        const activeLicenses = enrichedLicenses.filter((l) => l.status === 'active').length;
        const suspendedLicenses = enrichedLicenses.filter((l) => l.status === 'suspended').length;

        const validSavedArticles = (userDoc.savedArticles || [])
            .filter((art) => art && art._id)
            .map((art) => {
                const raw = art.toObject ? art.toObject() : art;
                return {
                    ...raw,
                    _id: String(raw._id),
                    category: cleanText(raw.category || 'Engineering'),
                    tags: normalizeTags(raw.tags),
                    readingTime: estimateReadMinutes(raw, 0)
                };
            });

        const savedArticleIds = validSavedArticles.map((art) => art._id);
        const readArticleIds = Array.from(
            new Set((userDoc.readArticles || []).filter(Boolean).map((id) => String(id)))
        );
        const courseProgress = Array.isArray(userDoc.courseProgress)
            ? userDoc.courseProgress
            : [];

        const academyBundle = summarizeAcademyProgress(
            [...forgeCourses, ...mergedDecks],
            courseProgress
        );

        const userSafe = userDoc.toObject();
        userSafe.savedArticles = savedArticleIds;
        userSafe.readArticles = readArticleIds;
        userSafe.courseProgress = courseProgress;
        userSafe.licenses = enrichedLicenses;
const hasPassword = Boolean(userSafe.password);
const hasGoogle = Boolean(userSafe.googleId);
delete userSafe.password;
userSafe.hasPassword = hasPassword;
userSafe.hasGoogle = hasGoogle;
        res.json({
            success: true,
            user: userSafe,
            stats: {
                totalLicenses: enrichedLicenses.length,
                activeLicenses,
                suspendedLicenses,
                savedArticlesCount: validSavedArticles.length,
                readArticlesCount: readArticleIds.length,
                availableArticlesCount: pulseArticles.length,
                availableCoursesCount: forgeCourses.length,
                availableDecksCount: mergedDecks.length,
                availableSystemsCount: systems.length,
                startedLearningCount: academyBundle.summary.startedCount,
                completedLearningCount: academyBundle.summary.completedCount,
                avgLearningProgress: academyBundle.summary.avgProgress
            },
            licenses: enrichedLicenses,
            savedArticles: validSavedArticles,
            savedArticleIds,
            readArticleIds,
            courseProgress,
            learningSummary: academyBundle.summary,
            recentArticles: pulseArticles.slice(0, 6),
            recentCourses: forgeCourses.slice(0, 4),
            recentDecks: mergedDecks.slice(0, 6),
            systems
        });
    } catch (error) {
        console.error('❌ Dashboard Overview Error:', error.message);
        res.status(500).json({ success: false, error: 'تعذر تحميل بيانات لوحة التحكم.' });
    }
});

// 2. إدارة التراخيص مع الفلترة
router.get('/licenses', async (req, res) => {
    try {
        const authCheck = await ensureActiveUser(req.user.id, 'licenses isActive');
        if (!authCheck.ok) {
            return res.status(authCheck.status).json({ success: false, error: authCheck.error });
        }

        const systems = await System.find().lean();
        const systemsByTitle = new Map(
            systems.map((sys) => [normalizeKey(sys.title), sys])
        );

        const allLicenses = (authCheck.userDoc.licenses || []).map((lic) =>
            mapLicenseWithSystem(lic, systemsByTitle)
        );

        const summary = {
            total: allLicenses.length,
            active: allLicenses.filter((l) => l.status === 'active').length,
            suspended: allLicenses.filter((l) => l.status === 'suspended').length
        };

        const statusFilter = String(req.query.status || 'all').toLowerCase();
        const q = normalizeKey(req.query.q);

        const filtered = allLicenses.filter((lic) => {
            if (statusFilter !== 'all' && lic.status !== statusFilter) return false;
            if (!q) return true;
            return (
                normalizeKey(lic.systemName).includes(q) ||
                normalizeKey(lic.licenseKey).includes(q) ||
                normalizeKey(lic.matchedSystem?.category).includes(q)
            );
        });

        res.json({ success: true, summary, data: filtered });
    } catch (error) {
        console.error('❌ Dashboard Licenses Error:', error.message);
        res.status(500).json({ success: false, error: 'تعذر جلب التراخيص الخاصة بك.' });
    }
});

// 3. جلب المقالات المحفوظة من MongoDB
router.get('/saved-articles', async (req, res) => {
    try {
        const userDoc = await User.findById(req.user.id)
            .select('savedArticles isActive')
            .populate({
                path: 'savedArticles',
                select:
                    'articleTitle title articleExcerpt excerpt category tags readingTime contentType views createdAt publishedAt slug status authorName'
            });

        if (!userDoc || userDoc.isActive === false) {
            return res.status(403).json({
                success: false,
                error: 'الحساب غير متاح أو تم تعليقه من قبل الإدارة.'
            });
        }

        const validArticles = (userDoc.savedArticles || []).filter((art) => art && art._id);

        res.json({
            success: true,
            data: validArticles,
            savedArticleIds: validArticles.map((art) => String(art._id))
        });
    } catch (error) {
        console.error('❌ Saved Articles Fetch Error:', error.message);
        res.status(500).json({ success: false, error: 'تعذر جلب المقالات المحفوظة.' });
    }
});

// 4. إضافة أو إزالة مقال من المحفوظات بشكل ذرّي
router.post('/saved-articles/:articleId/toggle', async (req, res) => {
    try {
        const { articleId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(articleId)) {
            return res.status(400).json({ success: false, error: 'معرّف المقال غير صالح.' });
        }

        const [authCheck, articleExists] = await Promise.all([
            ensureActiveUser(req.user.id, 'savedArticles isActive'),
            Article.exists({ _id: articleId })
        ]);

        if (!authCheck.ok) {
            return res.status(authCheck.status).json({ success: false, error: authCheck.error });
        }
        if (!articleExists) {
            return res.status(404).json({ success: false, error: 'المقال غير موجود أو تم حذفه.' });
        }

        const alreadySaved = (authCheck.userDoc.savedArticles || []).some(
            (id) => String(id) === String(articleId)
        );

        const updateOp = alreadySaved
            ? { $pull: { savedArticles: articleId } }
            : { $addToSet: { savedArticles: articleId } };

        const updatedUser = await User.findByIdAndUpdate(req.user.id, updateOp, {
            returnDocument: 'after'
        }).select('savedArticles');

        const savedArticleIds = (updatedUser?.savedArticles || []).map((id) => String(id));

        res.json({
            success: true,
            saved: !alreadySaved,
            savedArticleIds,
            count: savedArticleIds.length
        });
    } catch (error) {
        console.error('❌ Toggle Saved Article Error:', error.message);
        res.status(500).json({ success: false, error: 'تعذر تحديث قائمة المحفوظات.' });
    }
});

// 5. [جديد - الخطوة 3] مركز Pulse مع الفلاتر وحالة القراءة والتصنيفات والوسوم
router.get('/reading', async (req, res) => {
    try {
        const [authCheck, articles] = await Promise.all([
            ensureActiveUser(req.user.id, 'savedArticles readArticles isActive'),
            loadPulseArticlesLean()
        ]);

        if (!authCheck.ok) {
            return res.status(authCheck.status).json({ success: false, error: authCheck.error });
        }

        const savedSet = new Set(
            (authCheck.userDoc.savedArticles || []).filter(Boolean).map((id) => String(id))
        );
        const readSet = new Set(
            (authCheck.userDoc.readArticles || []).filter(Boolean).map((id) => String(id))
        );

        const categoriesMap = new Map();
        const tagsMap = new Map();

        const enriched = articles.map((art) => {
            if (art.category) {
                categoriesMap.set(art.category, (categoriesMap.get(art.category) || 0) + 1);
            }
            art.tags.forEach((tag) => {
                tagsMap.set(tag, (tagsMap.get(tag) || 0) + 1);
            });

            return {
                ...art,
                isSaved: savedSet.has(art._id),
                isRead: readSet.has(art._id)
            };
        });

        const counts = {
            all: enriched.length,
            unread: enriched.filter((a) => !a.isRead).length,
            read: enriched.filter((a) => a.isRead).length,
            saved: enriched.filter((a) => a.isSaved).length
        };

        res.json({
            success: true,
            data: enriched,
            savedArticleIds: Array.from(savedSet),
            readArticleIds: Array.from(readSet),
            counts,
            facets: {
                categories: Array.from(categoriesMap.entries())
                    .map(([name, count]) => ({ name, count }))
                    .sort((a, b) => b.count - a.count),
                tags: Array.from(tagsMap.entries())
                    .map(([name, count]) => ({ name, count }))
                    .sort((a, b) => b.count - a.count)
                    .slice(0, 24)
            }
        });
    } catch (error) {
        console.error('❌ Dashboard Reading Error:', error.message);
        res.status(500).json({ success: false, error: 'تعذر جلب أرشيف Pulse وحالة القراءة.' });
    }
});

// 6. [جديد - الخطوة 3] مزامنة سجل القراءة من localStorage إلى MongoDB
router.post('/read-articles/sync', async (req, res) => {
    try {
        const authCheck = await ensureActiveUser(req.user.id, 'readArticles isActive');
        if (!authCheck.ok) {
            return res.status(authCheck.status).json({ success: false, error: authCheck.error });
        }

        const rawIds = Array.isArray(req.body?.articleIds) ? req.body.articleIds : [];
        const validIds = Array.from(
            new Set(
                rawIds
                    .map((id) => String(id || '').trim())
                    .filter((id) => mongoose.Types.ObjectId.isValid(id))
            )
        ).slice(0, MAX_SYNC_READ_IDS);

        if (validIds.length === 0) {
            const currentIds = (authCheck.userDoc.readArticles || []).map((id) => String(id));
            return res.json({ success: true, syncedCount: 0, readArticleIds: currentIds });
        }

        const existingArticles = await Article.find({ _id: { $in: validIds } })
            .select('_id')
            .lean();
        const verifiedIds = existingArticles.map((doc) => doc._id);

        let updatedDoc = authCheck.userDoc;
        if (verifiedIds.length > 0) {
            updatedDoc = await User.findByIdAndUpdate(
                req.user.id,
                { $addToSet: { readArticles: { $each: verifiedIds } } },
                { returnDocument: 'after' }
            ).select('readArticles');
        }

        const readArticleIds = Array.from(
            new Set((updatedDoc?.readArticles || []).filter(Boolean).map((id) => String(id)))
        );

        res.json({
            success: true,
            syncedCount: verifiedIds.length,
            readArticleIds,
            count: readArticleIds.length
        });
    } catch (error) {
        console.error('❌ Sync Read Articles Error:', error.message);
        res.status(500).json({ success: false, error: 'تعذر مزامنة سجل القراءة.' });
    }
});

// 7. [جديد - الخطوة 3] تعليم مقال كمقروء / غير مقروء ذرياً
router.post('/read-articles/:articleId/toggle', async (req, res) => {
    try {
        const { articleId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(articleId)) {
            return res.status(400).json({ success: false, error: 'معرّف المقال غير صالح.' });
        }

        const [authCheck, articleExists] = await Promise.all([
            ensureActiveUser(req.user.id, 'readArticles isActive'),
            Article.exists({ _id: articleId })
        ]);

        if (!authCheck.ok) {
            return res.status(authCheck.status).json({ success: false, error: authCheck.error });
        }
        if (!articleExists) {
            return res.status(404).json({ success: false, error: 'المقال غير موجود أو تم حذفه.' });
        }

        const alreadyRead = (authCheck.userDoc.readArticles || []).some(
            (id) => String(id) === String(articleId)
        );
        const targetState =
            typeof req.body?.read === 'boolean' ? req.body.read : !alreadyRead;

        const updateOp = targetState
            ? { $addToSet: { readArticles: articleId } }
            : { $pull: { readArticles: articleId } };

        const updatedUser = await User.findByIdAndUpdate(req.user.id, updateOp, {
            returnDocument: 'after'
        }).select('readArticles');

        const readArticleIds = Array.from(
            new Set((updatedUser?.readArticles || []).filter(Boolean).map((id) => String(id)))
        );

        res.json({
            success: true,
            isRead: targetState,
            readArticleIds,
            count: readArticleIds.length
        });
    } catch (error) {
        console.error('❌ Toggle Read Article Error:', error.message);
        res.status(500).json({ success: false, error: 'تعذر تحديث حالة قراءة المقال.' });
    }
});

// 8. [جديد - الخطوة 3] مركز التعلّم الموحد (Forge & Decks) مع التقدّم الفعلي
router.get('/academy', async (req, res) => {
    try {
        const [authCheck, forgeCourses, mergedDecks] = await Promise.all([
            ensureActiveUser(req.user.id, 'courseProgress isActive'),
            loadForgeCourses(100),
            loadMergedDecks(100)
        ]);

        if (!authCheck.ok) {
            return res.status(authCheck.status).json({ success: false, error: authCheck.error });
        }

        const courseProgress = Array.isArray(authCheck.userDoc.courseProgress)
            ? authCheck.userDoc.courseProgress
            : [];

        const bundle = summarizeAcademyProgress([...forgeCourses, ...mergedDecks], courseProgress);

        const categoriesMap = new Map();
        bundle.items.forEach((item) => {
            if (item.category) {
                categoriesMap.set(item.category, (categoriesMap.get(item.category) || 0) + 1);
            }
        });

        res.json({
            success: true,
            data: bundle.items,
            summary: bundle.summary,
            courseProgress,
            facets: {
                categories: Array.from(categoriesMap.entries())
                    .map(([name, count]) => ({ name, count }))
                    .sort((a, b) => b.count - a.count)
            }
        });
    } catch (error) {
        console.error('❌ Dashboard Academy Error:', error.message);
        res.status(500).json({ success: false, error: 'تعذر تحميل بيانات التعلّم والتقدّم.' });
    }
});

// 9. [جديد - الخطوة 3] مزامنة تقدّم الكورسات من localStorage إلى MongoDB بدمج Union آمن
// ملاحظة: يجب إبقاؤه قبل مسار /progress/:itemId حتى لا يُعامَل sync كـ itemId
router.post('/progress/sync', async (req, res) => {
    try {
        const authCheck = await ensureActiveUser(req.user.id, 'courseProgress isActive');
        if (!authCheck.ok) {
            return res.status(authCheck.status).json({ success: false, error: authCheck.error });
        }

        const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
        if (rawItems.length === 0) {
            return res.json({
                success: true,
                syncedCount: 0,
                courseProgress: authCheck.userDoc.courseProgress || []
            });
        }

        const currentMap = new Map(
            (authCheck.userDoc.courseProgress || []).map((p) => [String(p.itemId), p])
        );

        let syncedCount = 0;
        let latestProgress = authCheck.userDoc.courseProgress || [];

        for (const raw of rawItems.slice(0, MAX_SYNC_PROGRESS_ITEMS)) {
            const rawId = String(raw?.itemId || '').trim();
            if (!SAFE_ITEM_ID_RE.test(rawId)) continue;

            const resolved = await resolveLearningItem(rawId);
            if (!resolved || resolved.totalModules <= 0) continue;

            const existing = currentMap.get(resolved.canonicalId);
            const existingModules = sanitizeModuleIndexes(
                existing?.completedModules,
                resolved.totalModules
            );
            const incomingModules = sanitizeModuleIndexes(
                raw?.completedModules,
                resolved.totalModules
            );

            // دمج Union لمنع محو أي تقدّم قادم من جهاز آخر
            const mergedModules = Array.from(new Set([...existingModules, ...incomingModules])).sort(
                (a, b) => a - b
            );

            if (
                existing &&
                mergedModules.length === existingModules.length &&
                mergedModules.every((val, i) => val === existingModules[i])
            ) {
                continue;
            }

            const percent = computeProgressPercent(mergedModules, resolved.totalModules);
            const entry = {
                itemId: resolved.canonicalId,
                itemSlug: resolved.itemSlug,
                itemType: resolved.itemType,
                completedModules: mergedModules,
                totalModules: resolved.totalModules,
                percent,
                lastAccessedAt: new Date(),
                completedAt: percent >= 100 ? existing?.completedAt || new Date() : null
            };

            latestProgress = await upsertCourseProgressEntry(req.user.id, entry);
            currentMap.set(resolved.canonicalId, entry);
            syncedCount += 1;
        }

        res.json({
            success: true,
            syncedCount,
            courseProgress: latestProgress
        });
    } catch (error) {
        console.error('❌ Sync Course Progress Error:', error.message);
        res.status(500).json({ success: false, error: 'تعذر مزامنة تقدّم الكورسات.' });
    }
});

// 10. [جديد - الخطوة 3] تحديث تقدّم الوحدات لعنصر تعلّمي واحد بشكل ذرّي
router.post('/progress/:itemId', async (req, res) => {
    try {
        const rawItemId = String(req.params.itemId || '').trim();
        if (!SAFE_ITEM_ID_RE.test(rawItemId)) {
            return res.status(400).json({ success: false, error: 'معرّف الكورس أو الدليل غير صالح.' });
        }

        const [authCheck, resolved] = await Promise.all([
            ensureActiveUser(req.user.id, 'courseProgress isActive'),
            resolveLearningItem(rawItemId)
        ]);

        if (!authCheck.ok) {
            return res.status(authCheck.status).json({ success: false, error: authCheck.error });
        }
        if (!resolved) {
            return res.status(404).json({ success: false, error: 'الكورس أو الدليل غير موجود.' });
        }

        const existing = (authCheck.userDoc.courseProgress || []).find(
            (p) =>
                String(p.itemId) === resolved.canonicalId ||
                (resolved.itemSlug && String(p.itemSlug) === resolved.itemSlug)
        );

        const bodyTotal = Number(req.body?.totalModules);
        const effectiveTotal =
            resolved.totalModules > 0
                ? resolved.totalModules
                : Number.isInteger(bodyTotal) && bodyTotal > 0 && bodyTotal <= MAX_MODULES_LIMIT
                ? bodyTotal
                : 0;

        const completedModules = sanitizeModuleIndexes(
            req.body?.completedModules,
            effectiveTotal
        );
        const percent = computeProgressPercent(completedModules, effectiveTotal);

        const entry = {
            itemId: resolved.canonicalId,
            itemSlug: resolved.itemSlug,
            itemType: resolved.itemType,
            completedModules,
            totalModules: effectiveTotal,
            percent,
            lastAccessedAt: new Date(),
            completedAt: percent >= 100 ? existing?.completedAt || new Date() : null
        };

        const courseProgress = await upsertCourseProgressEntry(req.user.id, entry);

        res.json({
            success: true,
            item: entry,
            courseProgress
        });
    } catch (error) {
        console.error('❌ Save Course Progress Error:', error.message);
        res.status(500).json({ success: false, error: 'تعذر حفظ تقدّم الوحدات.' });
    }
});


router.use('/account', require('./accountRoutes'));


module.exports = router;