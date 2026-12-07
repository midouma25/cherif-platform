const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Article = require('../models/Article');
const System = require('../models/System');
const AuditLog = require('../models/AuditLog');
const { protect, superAdminOnly } = require('../middleware/authMiddleware');

let Deck = null;
try {
    Deck = require('../models/Deck');
} catch (_) {
    try {
        Deck = require('../models/VisualDeck');
    } catch (__) {
        Deck = null;
    }
}

const router = express.Router();

router.use(protect, superAdminOnly);

const normalizeDeckForAdmin = (doc) => {
    const obj = doc.toObject ? doc.toObject() : doc;
    const resolvedCourse =
        obj.course || (obj.blueprint?.version === '2.0-course' ? obj.blueprint : null);
    const modules = Array.isArray(resolvedCourse?.modules) ? resolvedCourse.modules : [];

    return {
        ...obj,
        _id: obj._id,
        contentType: 'deck',
        title: obj.articleTitle || obj.title || resolvedCourse?.hero?.title || obj.topic || 'كورس تطبيقي',
        articleTitle: obj.articleTitle || obj.title || resolvedCourse?.hero?.title || obj.topic || 'كورس تطبيقي',
        articleExcerpt: obj.articleExcerpt || obj.excerpt || resolvedCourse?.hero?.subtitle || obj.caption || '',
        course: resolvedCourse,
        courseMode: obj.courseMode || resolvedCourse?.courseMode || obj.archetype || 'build_track',
        modulesCount: obj.modulesCount || modules.length
    };
};

// 1. نظرة شاملة + سجل المراقبة
router.get('/overview', async (req, res) => {
    try {
        let deckCollectionDocs = [];
        if (Deck) {
            try {
                deckCollectionDocs = await Deck.find().sort({ isFeatured: -1, createdAt: -1 }).lean();
            } catch (_) {
                deckCollectionDocs = [];
            }
        }

        const [users, allArticles, systems, auditLogs] = await Promise.all([
            User.find().select('-password').sort({ createdAt: -1 }),
            Article.find().sort({ isFeatured: -1, createdAt: -1 }).lean(),
            System.find().sort({ createdAt: -1 }),
            AuditLog ? AuditLog.find().sort({ createdAt: -1 }).limit(30) : Promise.resolve([])
        ]);

        const articleDecks = allArticles.filter((a) => a.contentType === 'deck');
        const articles = allArticles.filter((a) => a.contentType !== 'deck');

        const mergedDecksMap = new Map();
        [...deckCollectionDocs, ...articleDecks].forEach((d) => {
            mergedDecksMap.set(String(d._id), normalizeDeckForAdmin(d));
        });
        const decks = Array.from(mergedDecksMap.values());

        const totalLicenses = users.reduce((acc, u) => acc + (u.licenses?.length || 0), 0);
        const adminsCount = users.filter((u) => u.role === 'admin' || u.role === 'superadmin').length;
        const crashCoursesCount = articles.filter(
            (a) =>
                a.contentType === 'crash_course' ||
                a.studioType === 'business_saas' ||
                a.studioType === 'roadmap_steps'
        ).length;

        res.json({
            success: true,
            stats: {
                totalUsers: users.length,
                adminsCount,
                totalArticles: articles.length,
                totalCrashCourses: crashCoursesCount,
                totalDecks: decks.length,
                totalSystems: systems.length,
                totalLicenses
            },
            users,
            articles,
            decks,
            systems,
            auditLogs
        });
    } catch (error) {
        console.error('❌ Overview Error:', error);
        res.status(500).json({ success: false, error: 'فشل جلب بيانات القيادة المركزية.' });
    }
});

// 2. تثبيت أو إلغاء تثبيت مقال / كراش كورس في الصدارة
router.patch('/articles/:id/feature', async (req, res) => {
    try {
        const article = await Article.findById(req.params.id);
        if (!article) return res.status(404).json({ success: false, error: 'المحتوى غير موجود.' });

        const nextState = !article.isFeatured;
        if (nextState) {
            await Article.updateMany({ contentType: { $ne: 'deck' } }, { isFeatured: false });
        }
        article.isFeatured = nextState;
        await article.save();

        const actor = await User.findById(req.user.id);
        if (AuditLog) {
            await AuditLog.create({
                actorName: actor?.fullName || 'Super Admin',
                actorRole: 'superadmin',
                action: nextState ? 'تثبيت محتوى في الصدارة' : 'إلغاء تثبيت محتوى',
                target: article.articleTitle
            });
        }

        res.json({ success: true, isFeatured: article.isFeatured });
    } catch (error) {
        res.status(500).json({ success: false, error: 'فشل تحديث حالة التثبيت.' });
    }
});

// 2B. تثبيت أو إلغاء تثبيت كورس تطبيقي / دليل بصري (Deck) في الصدارة
router.patch('/decks/:id/feature', async (req, res) => {
    try {
        let targetDoc = null;
        let targetModel = null;

        if (Deck) {
            targetDoc = await Deck.findById(req.params.id);
            if (targetDoc) targetModel = Deck;
        }
        if (!targetDoc) {
            targetDoc = await Article.findOne({ _id: req.params.id, contentType: 'deck' });
            if (targetDoc) targetModel = Article;
        }

        if (!targetDoc || !targetModel) {
            return res.status(404).json({ success: false, error: 'الكورس أو الدليل البصري غير موجود.' });
        }

        const nextState = !targetDoc.isFeatured;
        if (nextState) {
            if (Deck) await Deck.updateMany({}, { isFeatured: false });
            await Article.updateMany({ contentType: 'deck' }, { isFeatured: false });
        }

        targetDoc.isFeatured = nextState;
        await targetDoc.save();

        const actor = await User.findById(req.user.id);
        if (AuditLog) {
            await AuditLog.create({
                actorName: actor?.fullName || 'Super Admin',
                actorRole: 'superadmin',
                action: nextState ? 'تثبيت كورس تطبيقي في الصدارة' : 'إلغاء تثبيت كورس تطبيقي',
                target: targetDoc.articleTitle || targetDoc.title
            });
        }

        res.json({ success: true, isFeatured: targetDoc.isFeatured });
    } catch (error) {
        res.status(500).json({ success: false, error: 'فشل تحديث حالة تثبيت الكورس التطبيقي.' });
    }
});

// 2C. حذف كورس تطبيقي / دليل بصري سيادياً
router.delete('/decks/:id', async (req, res) => {
    try {
        let deletedTitle = '';
        let deleted = false;

        if (Deck) {
            const deckDoc = await Deck.findById(req.params.id);
            if (deckDoc) {
                deletedTitle = deckDoc.articleTitle || deckDoc.title;
                await deckDoc.deleteOne();
                deleted = true;
            }
        }

        if (!deleted) {
            const artDeck = await Article.findOne({ _id: req.params.id, contentType: 'deck' });
            if (artDeck) {
                deletedTitle = artDeck.articleTitle || artDeck.title;
                await artDeck.deleteOne();
                deleted = true;
            }
        }

        if (!deleted) {
            return res.status(404).json({ success: false, error: 'الكورس التطبيقي غير موجود.' });
        }

        const actor = await User.findById(req.user.id);
        if (AuditLog) {
            await AuditLog.create({
                actorName: actor?.fullName || 'Super Admin',
                actorRole: 'superadmin',
                action: 'حذف كورس تطبيقي سيادياً',
                target: deletedTitle
            });
        }

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: 'فشل حذف الكورس التطبيقي.' });
    }
});

// 3. تغيير رتبة أي حساب
router.patch('/users/:id/role', async (req, res) => {
    try {
        const { role } = req.body;
        if (!['client', 'admin', 'superadmin'].includes(role)) {
            return res.status(400).json({ success: false, error: 'رتبة غير صالحة.' });
        }
        if (req.params.id === req.user.id) {
            return res.status(400).json({ success: false, error: 'لا يمكنك خفض رتبة حسابك السيادي بنفسك.' });
        }

        const updated = await User.findByIdAndUpdate(
            req.params.id,
            { role },
            { returnDocument: 'after' }
        ).select('-password');

        const actor = await User.findById(req.user.id);
        if (AuditLog) {
            await AuditLog.create({
                actorName: actor?.fullName || 'Super Admin',
                actorRole: 'superadmin',
                action: `تغيير رتبة إلى ${role}`,
                target: updated.email
            });
        }

        res.json({ success: true, user: updated });
    } catch (error) {
        res.status(500).json({ success: false, error: 'فشل تحديث الرتبة.' });
    }
});

// 4. تعديل بيانات حساب (EXP / الشركة / إعادة تعيين كلمة المرور)
router.patch('/users/:id/manage', async (req, res) => {
    try {
        const { exp, companyName, newPassword } = req.body;
        const targetUser = await User.findById(req.params.id);
        if (!targetUser) return res.status(404).json({ success: false, error: 'المستخدم غير موجود.' });

        if (exp !== undefined && !isNaN(Number(exp))) {
            targetUser.exp = Number(exp);
        }
        if (companyName !== undefined) {
            targetUser.companyName = companyName;
        }
        if (newPassword && newPassword.trim().length >= 6) {
            const salt = await bcrypt.genSalt(10);
            targetUser.password = await bcrypt.hash(newPassword.trim(), salt);
        }

        await targetUser.save();

        const actor = await User.findById(req.user.id);
        if (AuditLog) {
            await AuditLog.create({
                actorName: actor?.fullName || 'Super Admin',
                actorRole: 'superadmin',
                action: 'تعديل سيادي لبيانات حساب',
                target: targetUser.email
            });
        }

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر تحديث بيانات المستخدم.' });
    }
});

// 5. تجميد أو تفعيل حساب
router.patch('/users/:id/status', async (req, res) => {
    try {
        if (req.params.id === req.user.id) {
            return res.status(400).json({ success: false, error: 'لا يمكنك تجميد حسابك الشخصي.' });
        }

        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ success: false, error: 'المستخدم غير موجود.' });

        user.isActive = !user.isActive;
        await user.save();

        const actor = await User.findById(req.user.id);
        if (AuditLog) {
            await AuditLog.create({
                actorName: actor?.fullName || 'Super Admin',
                actorRole: 'superadmin',
                action: user.isActive ? 'إعادة تفعيل حساب' : 'تجميد حساب',
                target: user.email
            });
        }

        res.json({ success: true, isActive: user.isActive });
    } catch (error) {
        res.status(500).json({ success: false, error: 'فشل تغيير حالة الحساب.' });
    }
});

// 6. حذف حساب نهائياً
router.delete('/users/:id', async (req, res) => {
    try {
        if (req.params.id === req.user.id) {
            return res.status(400).json({ success: false, error: 'لا يمكنك حذف حسابك السيادي.' });
        }
        const target = await User.findById(req.params.id);
        await User.findByIdAndDelete(req.params.id);

        const actor = await User.findById(req.user.id);
        if (AuditLog) {
            await AuditLog.create({
                actorName: actor?.fullName || 'Super Admin',
                actorRole: 'superadmin',
                action: 'حذف حساب نهائياً',
                target: target?.email || req.params.id
            });
        }

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: 'فشل حذف الحساب.' });
    }
});

// 7. إصدار ترخيص B2B لأي مستخدم
router.post('/users/:id/licenses', async (req, res) => {
    try {
        const { systemName } = req.body;
        if (!systemName) return res.status(400).json({ success: false, error: 'اسم النظام مطلوب.' });

        const randomBlock = crypto.randomBytes(3).toString('hex').toUpperCase();
        const licenseKey = `XRV-${Math.floor(1000 + Math.random() * 9000)}-${randomBlock}-2026`;

        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ success: false, error: 'المستخدم غير موجود.' });

        user.licenses.push({ systemName, licenseKey, status: 'active' });
        user.exp += 500;
        await user.save();

        const actor = await User.findById(req.user.id);
        if (AuditLog) {
            await AuditLog.create({
                actorName: actor?.fullName || 'Super Admin',
                actorRole: 'superadmin',
                action: `إصدار ترخيص (${systemName})`,
                target: user.email
            });
        }

        res.json({ success: true, licenseKey });
    } catch (error) {
        res.status(500).json({ success: false, error: 'فشل إصدار الترخيص.' });
    }
});

// 8. سحب وإلغاء ترخيص محدد من مستخدم
router.delete('/users/:userId/licenses/:licenseId', async (req, res) => {
    try {
        const user = await User.findById(req.params.userId);
        if (!user) return res.status(404).json({ success: false, error: 'المستخدم غير موجود.' });

        user.licenses = user.licenses.filter((l) => l._id.toString() !== req.params.licenseId);
        await user.save();

        const actor = await User.findById(req.user.id);
        if (AuditLog) {
            await AuditLog.create({
                actorName: actor?.fullName || 'Super Admin',
                actorRole: 'superadmin',
                action: 'سحب ترخيص برمجي',
                target: user.email
            });
        }

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: 'فشل سحب الترخيص.' });
    }
});

module.exports = router;