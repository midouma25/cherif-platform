require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Article = require('./models/Article');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// الاتصال بقاعدة البيانات
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Connected to XERIV Database (MongoDB)'))
  .catch((err) => console.error('❌ MongoDB Error:', err.message));

// 1. مسار استقبال المحتوى (مقالات Pulse أو كراش كورس Forge) من AutoFactory
app.post('/api/articles', async (req, res) => {
    try {
        const {
            articleTitle,
            articleExcerpt,
            sections,
            contentType,
            studioType,
            courseBlueprint,
            category,
            tags,
            authorId,
            authorName
        } = req.body;

        if (!articleTitle) return res.status(400).json({ error: 'العنوان مطلوب' });

        const isCrashCourse =
            contentType === 'crash_course' ||
            studioType === 'business_saas' ||
            studioType === 'roadmap_steps' ||
            Boolean(courseBlueprint);

        const resolvedContentType = isCrashCourse ? 'crash_course' : 'article';

        const newArticle = new Article({
            articleTitle,
            articleExcerpt: articleExcerpt || (
                isCrashCourse
                    ? 'كراش كورس تطبيقي متكامل من XERIV Forge'
                    : 'مقال تقني جديد من XERIV Pulse'
            ),
            sections: sections || [],
            contentType: resolvedContentType,
            studioType: studioType || 'template_binary',
            courseBlueprint: courseBlueprint || null,
            category: category || (isCrashCourse ? 'خرائط التنفيذ التقنية' : 'هندسة النظم التقنية'),
            tags: Array.isArray(tags) ? tags : [],
            authorId: authorId || 'autofactory',
            authorName: authorName || 'XERIV AutoFactory'
        });

        const savedArticle = await newArticle.save();
        console.log(`📥 تم استلام وحفظ [${resolvedContentType}] جديد: ${articleTitle} | المؤلف: ${savedArticle.authorName}`);

        res.status(201).json({
            success: true,
            articleId: savedArticle._id,
            contentType: savedArticle.contentType,
            data: savedArticle
        });
    } catch (error) {
        console.error('❌ خطأ في حفظ المحتوى:', error);
        res.status(500).json({ success: false, error: 'تعذر حفظ المحتوى' });
    }
});

// 2. مسار جلب آخر المحتويات (يدعم الفلترة الاختيارية عبر ?contentType=article أو ?contentType=crash_course)

app.get('/api/articles/latest', async (req, res) => {
    try {
        const filter = {};
        if (req.query.contentType) {
            filter.contentType = req.query.contentType;
        }
        const articles = await Article.find(filter).sort({ createdAt: -1 }).limit(50);
        res.json({ success: true, data: articles });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب المحتوى' });
    }
});


// 3. مسار جلب مقال أو كراش كورس محدد بالـ ID
app.get('/api/articles/:id', async (req, res) => {
    try {
        const article = await Article.findById(req.params.id);
        if (!article) return res.status(404).json({ success: false, error: 'المحتوى غير موجود' });

        res.json({ success: true, data: article });
    } catch (error) {
        res.status(500).json({ success: false, error: 'تعذر جلب المحتوى' });
    }
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
    console.log(`🚀 XERIV Backend Server is running on port ${PORT}`);
});