require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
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

// ==========================================
// 🎴 مسارات جناح XERIV Decks
// ==========================================
const XERIV_DECKS_DB = path.join(__dirname, 'xeriv_decks.json');

const readXerivDecks = () => {
    try {
        if (!fs.existsSync(XERIV_DECKS_DB)) return [];
        return JSON.parse(fs.readFileSync(XERIV_DECKS_DB, 'utf8'));
    } catch {
        return [];
    }
};

// ==========================================
// 🎴 مسارات جناح XERIV Decks (MongoDB Storage - Port 5001)
// ==========================================
const deckSchema = new mongoose.Schema(
    {
        title: { type: String, required: true },
        slug: { type: String, default: '' },
        excerpt: { type: String, default: '' },
        topic: { type: String, default: '' },
        triggerKeyword: { type: String, default: 'XERIV' },
        caption: { type: String, default: '' },
        slides: { type: Array, default: [] },
        images: { type: [String], default: [] },
        forgeCourseUrl: { type: String, default: null },
        pulseArticleUrl: { type: String, default: null },
        authorId: { type: String, default: 'autofactory' },
        authorName: { type: String, default: 'XERIV AutoFactory' },
        views: { type: Number, default: 0 }
    },
    { timestamps: true }
);

const Deck = mongoose.models.Deck || mongoose.model('Deck', deckSchema);

// 1. استقبال وحفظ Deck جديد في MongoDB
app.post('/api/decks', async (req, res) => {
    try {
        const {
            title,
            excerpt,
            topic,
            triggerKeyword,
            caption,
            slides,
            images,
            forgeCourseUrl,
            pulseArticleUrl,
            authorId,
            authorName
        } = req.body;

        if (!slides || !Array.isArray(slides) || slides.length === 0 || !images || images.length === 0) {
            return res.status(400).json({ success: false, error: 'بيانات الشرائح أو الصور ناقصة.' });
        }

        const newDeck = await Deck.create({
            title: title || topic || 'دليل بصري تفاعلي',
            excerpt: excerpt || '',
            topic: topic || title || '',
            triggerKeyword: triggerKeyword || 'XERIV',
            caption: caption || '',
            slides,
            images,
            forgeCourseUrl: forgeCourseUrl || null,
            pulseArticleUrl: pulseArticleUrl || null,
            authorId: authorId || 'autofactory',
            authorName: authorName || 'XERIV AutoFactory'
        });

        newDeck.slug = newDeck._id.toString();
        await newDeck.save();

        console.log(`🎴 [MongoDB] تم حفظ Deck جديد: "${newDeck.title}" | ID: ${newDeck._id}`);

        res.status(201).json({
            success: true,
            deck: newDeck,
            publicUrl: `http://localhost:5173/decks/${newDeck._id}`
        });
    } catch (error) {
        console.error('❌ خطأ في حفظ الـ Deck بقاعدة البيانات:', error.message);
        res.status(500).json({ success: false, error: 'تعذر حفظ الدليل البصري في قاعدة البيانات.' });
    }
});

// 2. جلب جميع الأدلة البصرية لصفحة /decks
app.get('/api/decks', async (req, res) => {
    try {
        const decks = await Deck.find().sort({ createdAt: -1 }).limit(100);
        res.json({ success: true, data: decks });
    } catch (error) {
        console.error('❌ خطأ في جلب قائمة الـ Decks:', error.message);
        res.status(500).json({ success: false, error: 'تعذر جلب الأدلة البصرية.' });
    }
});

// 3. جلب دليل بصري محدد عبر MongoDB _id أو slug
app.get('/api/decks/:id', async (req, res) => {
    try {
        const param = decodeURIComponent(req.params.id);
        let deck = null;

        if (mongoose.Types.ObjectId.isValid(param)) {
            deck = await Deck.findByIdAndUpdate(param, { $inc: { views: 1 } }, { new: true });
        }

        if (!deck) {
            deck = await Deck.findOneAndUpdate({ slug: param }, { $inc: { views: 1 } }, { new: true });
        }

        if (!deck) {
            return res.status(404).json({ success: false, error: 'هذا الدليل البصري غير موجود.' });
        }

        res.json({ success: true, data: deck });
    } catch (error) {
        console.error('❌ خطأ في جلب تفاصيل الـ Deck:', error.message);
        res.status(500).json({ success: false, error: 'حدث خطأ أثناء تحميل الدليل البصري.' });
    }
});


const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
    console.log(`🚀 XERIV Backend Server is running on port ${PORT}`);
});