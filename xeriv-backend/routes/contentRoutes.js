const express = require('express');
const jwt = require('jsonwebtoken');
const Article = require('../models/Article');
const System = require('../models/System');
const User = require('../models/User');
const { protect, adminOrSuper } = require('../middleware/authMiddleware');

const router = express.Router();

// ==========================================
// 📰 مسارات المقالات (Articles)
// ==========================================

// إنشاء مقال (يدعم AutoFactory بدون توكن + يدعم Admin/SuperAdmin بالتوكن)
router.post('/articles', async (req, res) => {
    try {
        const { articleTitle, articleExcerpt, sections } = req.body;
        if (!articleTitle) return res.status(400).json({ success: false, error: 'العنوان مطلوب' });

        let authorId = null;
        let authorName = 'XERIV AutoFactory';

        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            try {
                const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
                if (decoded.role !== 'admin' && decoded.role !== 'superadmin') {
                    return res.status(403).json({ success: false, error: 'غير مصرح لك بنشر المقالات.' });
                }
                const authorUser = await User.findById(decoded.id);
                if (authorUser) {
                    authorId = authorUser._id;
                    authorName = authorUser.fullName;
                }
            } catch (e) {
                return res.status(401).json({ success: false, error: 'توكن غير صالح.' });
            }
        }

        const newArticle = await Article.create({
            articleTitle,
            articleExcerpt: articleExcerpt || 'مقال تقني جديد من XERIV Pulse',
            sections: sections || [],
            author: authorId,
            authorName
        });

        res.status(201).json({ success: true, articleId: newArticle._id, data: newArticle });
    } catch (error) {
        console.error('❌ خطأ في حفظ المقال:', error);
        res.status(500).json({ success: false, error: 'تعذر حفظ المقال' });
    }
});

// جلب آخر المقالات العامة
router.get('/articles/latest', async (req, res) => {
    try {
        const articles = await Article.find().sort({ createdAt: -1 }).limit(20);
        res.json({ success: true, data: articles });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب المقالات' });
    }
});

// جلب مقالات الأدمن الحالي فقط (للاستوديو الخاص به)
router.get('/articles/my', protect, adminOrSuper, async (req, res) => {
    try {
        const articles = await Article.find({ author: req.user.id }).sort({ createdAt: -1 });
        res.json({ success: true, data: articles });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب مقالاتك' });
    }
});

// جلب مقال واحد بالتفصيل
router.get('/articles/:id', async (req, res) => {
    try {
        const article = await Article.findById(req.params.id);
        if (!article) return res.status(404).json({ success: false, error: 'المقال غير موجود' });
        res.json({ success: true, data: article });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب المقال' });
    }
});

// حذف مقال (المالك أو السوبر أدمن فقط)
router.delete('/articles/:id', protect, adminOrSuper, async (req, res) => {
    try {
        const article = await Article.findById(req.params.id);
        if (!article) return res.status(404).json({ success: false, error: 'المقال غير موجود' });

        const isOwner = article.author && article.author.toString() === req.user.id;
        if (!isOwner && req.user.role !== 'superadmin') {
            return res.status(403).json({ success: false, error: 'لا تملك صلاحية حذف مقال لم تقم بنشره.' });
        }

        await article.deleteOne();
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر حذف المقال' });
    }
});

// ==========================================
// 💻 مسارات الأنظمة والبرمجيات (Systems)
// ==========================================

// جلب جميع الأنظمة للواجهة العامة
router.get('/systems', async (req, res) => {
    try {
        const systems = await System.find().sort({ createdAt: -1 });
        res.json({ success: true, data: systems });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب الأنظمة' });
    }
});

// جلب أنظمة الأدمن الحالي فقط
router.get('/systems/my', protect, adminOrSuper, async (req, res) => {
    try {
        const systems = await System.find({ author: req.user.id }).sort({ createdAt: -1 });
        res.json({ success: true, data: systems });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب أنظمتك' });
    }
});

// إضافة نظام/برنامج جديد (Admin أو SuperAdmin)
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

        res.status(201).json({ success: true, data: newSystem });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر إضافة النظام' });
    }
});

// حذف نظام (المالك أو السوبر أدمن فقط)
router.delete('/systems/:id', protect, adminOrSuper, async (req, res) => {
    try {
        const system = await System.findById(req.params.id);
        if (!system) return res.status(404).json({ success: false, error: 'النظام غير موجود' });

        const isOwner = system.author && system.author.toString() === req.user.id;
        if (!isOwner && req.user.role !== 'superadmin') {
            return res.status(403).json({ success: false, error: 'لا تملك صلاحية حذف برنامج لم تقم بنشره.' });
        }

        await system.deleteOne();
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر حذف النظام' });
    }
});

module.exports = router;