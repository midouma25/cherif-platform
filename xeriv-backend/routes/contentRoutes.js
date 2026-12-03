const express = require('express');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const Article = require('../models/Article');
const System = require('../models/System');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { protect, adminOrSuper } = require('../middleware/authMiddleware');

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
        authorName: fallbackAuthorName || 'XERIV AutoFactory'
    };
};

// ==========================================
// 📰 مسارات المحتوى (Articles Pulse & Crash Courses Forge)
// ==========================================

// 1. قائمة الحسابات المتاحة لإسناد المحتوى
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

// 2. إنشاء مقال أو كراش كورس جديد (يدعم SuperAdmin + Admin + AutoFactory)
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
            assignedBy = callerUser.fullName;
            if (actorRole === 'superadmin' && (authorId || authorEmail)) {
                resolved = await resolveAuthorAttribution({
                    authorId,
                    authorEmail,
                    fallbackAuthorName: customAuthorName || 'XERIV AutoFactory'
                });
            } else {
                resolved = { author: callerUser._id, authorName: callerUser.fullName };
            }
        } else {
            resolved = await resolveAuthorAttribution({
                authorId,
                authorEmail,
                fallbackAuthorName: customAuthorName || 'XERIV AutoFactory'
            });
        }

        // تحديد نوع المحتوى بدقة (كراش كورس Forge أم مقال Pulse)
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

// 3. جلب المحتوى المنشور للجمهور (يدعم الفلترة عبر ?contentType=crash_course أو article)
router.get('/articles/latest', async (req, res) => {
    try {
        const filter = { status: { $ne: 'draft' } };

        if (req.query.contentType === 'crash_course') {
            filter.$or = [
                { contentType: 'crash_course' },
                { studioType: { $in: ['business_saas', 'roadmap_steps'] } }
            ];
        } else if (req.query.contentType === 'article') {
            filter.contentType = { $ne: 'crash_course' };
            filter.studioType = { $nin: ['business_saas', 'roadmap_steps'] };
        }

        const articles = await Article.find(filter)
            .sort({ isFeatured: -1, createdAt: -1 })
            .limit(50);

        res.json({ success: true, data: articles });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب المحتوى.' });
    }
});

// 4. جلب محتوى المستخدم الحالي
router.get('/articles/my', protect, adminOrSuper, async (req, res) => {
    try {
        const articles = await Article.find({ author: req.user.id }).sort({ updatedAt: -1 });
        res.json({ success: true, data: articles });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب محتواك.' });
    }
});

// 5. جلب مقال أو كراش كورس واحد بالتفصيل
router.get('/articles/:id', async (req, res) => {
    try {
        const article = await Article.findById(req.params.id);
        if (!article) return res.status(404).json({ success: false, error: 'المحتوى غير موجود.' });
        res.json({ success: true, data: article });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب المحتوى.' });
    }
});

// 6. تعديل مقال أو كراش كورس قائم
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

// 7. حذف مقال أو كراش كورس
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

module.exports = router;