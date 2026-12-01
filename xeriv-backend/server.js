require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Article = require('./models/Article');
const authRoutes = require('./routes/authRoutes');

// التحقق الصارم من متغيرات البيئة قبل الإقلاع
if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    console.error('🚨 خطأ قاتل: تأكد من تعريف MONGO_URI و JWT_SECRET داخل ملف .env');
    process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// الاتصال بقاعدة البيانات
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Connected to XERIV Database (MongoDB)'))
  .catch((err) => console.error('❌ MongoDB Error:', err.message));

// مسارات المصادقة وبوابة العملاء
app.use('/api/auth', authRoutes);

// 1. مسار استقبال المقالات من AutoFactory
app.post('/api/articles', async (req, res) => {
    try {
        const { articleTitle, articleExcerpt, sections } = req.body;
        
        if (!articleTitle) return res.status(400).json({ error: 'العنوان مطلوب' });

        const newArticle = new Article({
            articleTitle,
            articleExcerpt: articleExcerpt || 'مقال تقني جديد من XERIV Pulse',
            sections: sections || []
        });

        const savedArticle = await newArticle.save();
        console.log(`📥 تم استلام وحفظ مقال جديد: ${articleTitle}`);
        
        res.status(201).json({ success: true, articleId: savedArticle._id });
    } catch (error) {
        console.error('❌ خطأ في حفظ المقال:', error);
        res.status(500).json({ success: false, error: 'تعذر حفظ المقال' });
    }
});

// 2. مسار جلب آخر المقالات لصفحة Pulse
app.get('/api/articles/latest', async (req, res) => {
    try {
        const articles = await Article.find().sort({ createdAt: -1 }).limit(10);
        res.json({ success: true, data: articles });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب المقالات' });
    }
});

// 3. مسار جلب مقال محدد بالـ ID لصفحة Article Details
app.get('/api/articles/:id', async (req, res) => {
    try {
        const article = await Article.findById(req.params.id);
        if (!article) return res.status(404).json({ success: false, error: 'المقال غير موجود' });
        
        res.json({ success: true, data: article });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب المقال' });
    }
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
    console.log(`🚀 XERIV Backend Server is running on port ${PORT}`);
});