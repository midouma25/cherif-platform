const express = require('express');
const crypto = require('crypto');
const User = require('../models/User');
const Article = require('../models/Article');
const Deck = require('../models/Deck');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

// حماية جميع مسارات الأدمن بطبقتي التحقق
router.use(protect, adminOnly);

// 1. إحصائيات النظام الشاملة
router.get('/stats', async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalAdmins = await User.countDocuments({ role: 'admin' });
        const totalArticles = await Article.countDocuments({ contentType: { $ne: 'deck' } });
        const deckModelCount = Deck ? await Deck.countDocuments().catch(() => 0) : 0;
        const articleDeckCount = await Article.countDocuments({ contentType: 'deck' });
        const totalDecks = deckModelCount + articleDeckCount;
        const usersWithLicenses = await User.find({ 'licenses.0': { $exists: true } });
        const totalLicenses = usersWithLicenses.reduce((acc, u) => acc + u.licenses.length, 0);

        res.json({
            success: true,
            stats: { totalUsers, totalAdmins, totalArticles, totalDecks, totalLicenses }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب الإحصائيات.' });
    }
});

// 2. جلب جميع المستخدمين
router.get('/users', async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json({ success: true, users });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب قائمة المستخدمين.' });
    }
});

// 3. تغيير صلاحية مستخدم (Client <-> Admin)
router.patch('/users/:id/role', async (req, res) => {
    try {
        const { role } = req.body;
        if (!['client', 'admin'].includes(role)) {
            return res.status(400).json({ success: false, error: 'صلاحية غير صالحة.' });
        }

        const user = await User.findByIdAndUpdate(
            req.params.id,
            { role },
            { returnDocument: 'after' }
        ).select('-password');

        res.json({ success: true, user });
    } catch (error) {
        res.status(500).json({ success: false, error: 'فشل تحديث الصلاحية.' });
    }
});

// 4. إصدار وتفعيل ترخيص B2B جديد لعميل
router.post('/users/:id/licenses', async (req, res) => {
    try {
        const { systemName } = req.body;
        if (!systemName) {
            return res.status(400).json({ success: false, error: 'اسم النظام مطلوب.' });
        }

        const randomBlock = crypto.randomBytes(3).toString('hex').toUpperCase();
        const licenseKey = `XRV-${Math.floor(1000 + Math.random() * 9000)}-${randomBlock}-2026`;

        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ success: false, error: 'العميل غير موجود.' });

        user.licenses.push({ systemName, licenseKey, status: 'active' });
        user.exp += 500;
        await user.save();

        const userSafe = await User.findById(user._id).select('-password');
        res.json({ success: true, user: userSafe, licenseKey });
    } catch (error) {
        res.status(500).json({ success: false, error: 'فشل إصدار الترخيص.' });
    }
});

// 5. حذف مقال أو كراش كورس من Pulse / Forge
router.delete('/articles/:id', async (req, res) => {
    try {
        await Article.findByIdAndDelete(req.params.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر حذف المحتوى.' });
    }
});

// 6. حذف كورس تطبيقي أو دليل بصري (Decks)
router.delete('/decks/:id', async (req, res) => {
    try {
        if (Deck) {
            const deletedDeck = await Deck.findByIdAndDelete(req.params.id);
            if (deletedDeck) return res.json({ success: true });
        }
        await Article.findOneAndDelete({ _id: req.params.id, contentType: 'deck' });
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر حذف الكورس التطبيقي.' });
    }
});

module.exports = router;