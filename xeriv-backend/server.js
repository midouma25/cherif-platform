require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');

const authRoutes = require('./routes/authRoutes');
const contentRoutes = require('./routes/contentRoutes');
const superAdminRoutes = require('./routes/superAdminRoutes');
const adminRoutes = require('./routes/adminRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const mediaRoutes = require('./routes/mediaRoutes');
const xerivMediaRoutes = require('./routes/xerivMediaRoutes');
const { sanitizeBody, globalLimiter } = require('./middleware/securityMiddleware');

// 1. فحص المتغيرات الحرجة عند الإقلاع
if (!process.env.MONGO_URI || !process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    console.error('🚨 خطأ قاتل: عرّف MONGO_URI و JWT_SECRET (بطول 32 حرفاً على الأقل) داخل .env');
    process.exit(1);
}

const isProd = process.env.NODE_ENV === 'production';
if (isProd && (!process.env.AUTOMATION_API_KEY || process.env.AUTOMATION_API_KEY.length < 32)) {
    console.error('🚨 خطأ قاتل: يجب تعريف AUTOMATION_API_KEY بطول 32 حرفاً على الأقل في الإنتاج.');
    process.exit(1);
}

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', Number(process.env.TRUST_PROXY || 1));

// 2. ترويسات الأمان الأساسية (تسمح بعرض الصور في الفرونت إند عبر cross-origin)
app.use(
    helmet({
        crossOriginResourcePolicy: { policy: 'cross-origin' }
    })
);

// 3. قائمة نطاقات CORS المسموحة صراحةً
const allowedOrigins = (
    process.env.ALLOWED_ORIGINS ||
    (isProd ? '' : 'http://localhost:5173,http://127.0.0.1:5173')
)
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

app.use(
    cors({
        origin: (origin, cb) => {
            if (!origin) return cb(null, true); // طلبات السيرفر المباشرة (ليست متصفحاً)
            if (allowedOrigins.includes(origin)) return cb(null, true);
            const err = new Error('مصدر الطلب (Origin) غير مسموح به عبر CORS.');
            err.statusCode = 403;
            return cb(err);
        },
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key'],
        credentials: true
    })
);

// 4. تقليص حجم الطلب العام وتعقيم المدخلات ضد NoSQL Injection
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: false, limit: '2mb' }));
app.use(sanitizeBody);

// 5. تقديم الملفات الثابتة بأمان (حظر أي HTML أو SVG داخل /uploads)
const SAFE_UPLOAD_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.mp4', '.webm']);
const guardUploads = (req, res, next) => {
    const ext = path.extname(req.path || '').toLowerCase();
    if (!ext || !SAFE_UPLOAD_EXT.has(ext)) {
        return res.status(403).end();
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    next();
};

app.use(
    '/uploads',
    guardUploads,
    express.static(path.join(__dirname, 'uploads'), {
        dotfiles: 'deny',
        index: false,
        maxAge: '7d'
    })
);

app.use(
    '/dynamic_media',
    guardUploads,
    express.static(path.join(__dirname, 'public', 'dynamic_media'), {
        dotfiles: 'deny',
        index: false,
        maxAge: '7d'
    })
);

// 6. Rate Limiting عام على كل واجهات API
app.use('/api', globalLimiter);

app.use('/api/media', mediaRoutes);
app.use('/api/xeriv-media', xerivMediaRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use(['/api/superadmin', '/api/super-admin'], superAdminRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/content', contentRoutes);
// ⚠️ أزل السطر التالي بعد التأكد من أن الفرونت إند يستدعي /api/content/* فقط لتقليص سطح الهجوم
app.use('/api', contentRoutes);

// 7. 404 ومعالج أخطاء عام يخفي تفاصيل Stack Trace عن العميل
app.use((req, res) => {
    res.status(404).json({ success: false, error: 'المسار المطلوب غير موجود.' });
});

app.use((err, _req, res, _next) => {
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ success: false, error: 'صيغة JSON غير صالحة.' });
    }
    if (err.type === 'entity.too.large') {
        return res.status(413).json({ success: false, error: 'حجم البيانات يتجاوز الحد المسموح به.' });
    }
    const status = err.statusCode || err.status || 500;
    if (status >= 500) {
        console.error('❌ Unhandled Server Error:', err);
        return res.status(500).json({ success: false, error: 'حدث خطأ داخلي في الخادم.' });
    }
    return res.status(status).json({ success: false, error: err.message || 'طلب غير صالح.' });
});

mongoose
    .connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 30000,
        socketTimeoutMS: 45000
    })
    .then(() => {
        console.log('✅ Connected to XERIV Database (MongoDB)');
        const PORT = process.env.PORT || 5001;
        app.listen(PORT, () => {
            console.log(`🚀 XERIV Hardened Backend running on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error('❌ MongoDB Connection Error:', err.message);
        process.exit(1);
    });