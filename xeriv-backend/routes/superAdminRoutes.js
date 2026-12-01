const express = require('express');
const crypto = require('crypto');
const User = require('../models/User');
const Article = require('../models/Article');
const System = require('../models/System');
const { protect, superAdminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

// قفل كامل: لا يدخل هنا إلا superadmin
router.use(protect, superAdminOnly);

// 1. إحصائيات الإمبراطورية الشاملة
router.get('/overview', async (req, res) => {
    try {
        const [users, articles, systems] = await Promise.all([
            User.find().select('-password').sort({ createdAt: -1 }),
            Article.find().sort({ createdAt: -1 }),
            System.find().sort({ createdAt: -1 })
        ]);

        const totalLicenses = users.reduce((acc, u) => acc + (u.licenses?.length || 0), 0);
        const adminsCount = users.filter(u => u.role === 'admin' || u.role === 'superadmin').length;

        res.json({
            success: true,
            stats: {
                totalUsers: users.length,
                adminsCount,
                totalArticles: articles.length,
                totalSystems: systems.length,
                totalLicenses
            },
            users,
            articles,
            systems
        });
    } catch (error) {
        res.status(500).json({ success: false, error: 'فشل جلب بيانات القيادة المركزية.' });
    }
});

// 2. تغيير رتبة أي حساب (client / admin / superadmin)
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

        res.json({ success: true, user: updated });
    } catch (error) {
        res.status(500).json({ success: false, error: 'فشل تحديث الرتبة.' });
    }
});

// 3. تجميد أو تفعيل أي حساب
router.patch('/users/:id/status', async (req, res) => {
    try {
        if (req.params.id === req.user.id) {
            return res.status(400).json({ success: false, error: 'لا يمكنك تجميد حسابك الشخصي.' });
        }

        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ success: false, error: 'المستخدم غير موجود.' });

        user.isActive = !user.isActive;
        await user.save();

        res.json({ success: true, isActive: user.isActive });
    } catch (error) {
        res.status(500).json({ success: false, error: 'فشل تغيير حالة الحساب.' });
    }
});

// 4. حذف أي حساب نهائياً
router.delete('/users/:id', async (req, res) => {
    try {
        if (req.params.id === req.user.id) {
            return res.status(400).json({ success: false, error: 'لا يمكنك حذف حسابك السيادي.' });
        }
        await User.findByIdAndDelete(req.params.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: 'فشل حذف الحساب.' });
    }
});

// 5. إصدار ترخيص B2B لأي مستخدم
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

        res.json({ success: true, licenseKey });
    } catch (error) {
        res.status(500).json({ success: false, error: 'فشل إصدار الترخيص.' });
    }
});

module.exports = router;