require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const Article = require('./models/Article');
const authRoutes = require('./routes/authRoutes');
const contentRoutes = require('./routes/contentRoutes');
const superAdminRoutes = require('./routes/superAdminRoutes');
const adminRoutes = require('./routes/adminRoutes');

if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    console.error('🚨 خطأ قاتل: تأكد من تعريف MONGO_URI و JWT_SECRET داخل ملف .env');
    process.exit(1);
}

const dashboardRoutes = require('./routes/dashboardRoutes');
const app = express();

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/dynamic_media', express.static(path.join(__dirname, 'public', 'dynamic_media')));

app.use('/api/media', require('./routes/mediaRoutes'));
app.use('/api/xeriv-media', require('./routes/xerivMediaRoutes'));
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use(['/api/superadmin', '/api/super-admin'], superAdminRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/content', contentRoutes);
app.use('/api', contentRoutes);

// ترحيل تلقائي لأي أدلة بصرية كانت محفوظة في xeriv_decks.json إلى MongoDB
const migrateLegacyDecks = async () => {
    try {
        const legacyFile = path.join(__dirname, 'xeriv_decks.json');
        if (!fs.existsSync(legacyFile)) return;
        const raw = JSON.parse(fs.readFileSync(legacyFile, 'utf8'));
        if (!Array.isArray(raw) || raw.length === 0) return;

        for (const item of raw) {
            const slug = item.slug || item.id;
            if (!slug || !Array.isArray(item.images) || item.images.length === 0) continue;

            await Article.findOneAndUpdate(
                { contentType: 'deck', slug },
                {
                    $setOnInsert: {
                        articleTitle: item.title || item.topic || 'دليل بصري',
                        slug,
                        articleExcerpt: item.excerpt || item.caption || '',
                        category: 'أدلة التنفيذ البصرية',
                        status: 'published',
                        contentType: 'deck',
                        studioType: 'visual_deck',
                        topic: item.topic || '',
                        triggerKeyword: item.triggerKeyword || 'XERIV',
                        caption: item.caption || '',
                        slides: item.slides || [],
                        images: item.images,
                        forgeCourseUrl: item.forgeCourseUrl || null,
                        pulseArticleUrl: item.pulseArticleUrl || null,
                        authorId: item.authorId || 'autofactory',
                        authorName: item.authorName || 'XERIV AutoFactory'
                    }
                },
                { upsert: true }
            );
        }
        console.log(`🔄 تم التحقق من ترحيل (${raw.length}) أدلة بصرية من الملف المحلي إلى MongoDB.`);
    } catch (err) {
        console.error('⚠️ تعذر ترحيل xeriv_decks.json:', err.message);
    }
};

mongoose
    .connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 30000,
        socketTimeoutMS: 45000
    })
    .then(async () => {
        console.log('✅ Connected to XERIV Database (MongoDB)');
        await migrateLegacyDecks();

        const PORT = process.env.PORT || 5001;
        app.listen(PORT, () => {
            console.log(`🚀 XERIV Sovereign Backend running on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error('❌ MongoDB Connection Error:', err);
        process.exit(1);
    });