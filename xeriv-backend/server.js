require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const { z } = require('zod');

const {
    guardRequestKeys,
    sanitizeBody,
    globalLimiter,
    isSafeUrl
} = require('./middleware/securityMiddleware');

// 1. فحص Fail-Fast للمتغيرات البيئية باستخدام Zod 4 قبل تحميل المسارات
const WEAK_SECRETS = new Set([
    'secret',
    'jwt_secret',
    'changeme',
    'your-secret-key',
    'replace-me',
    'xeriv-secret',
    '12345678901234567890123456789012'
]);

const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(5001),
    MONGO_URI: z
        .string()
        .trim()
        .min(1, { error: 'MONGO_URI مفقود.' })
        .refine((v) => /^mongodb(\+srv)?:\/\//i.test(v), {
            error: 'MONGO_URI يجب أن يبدأ بـ mongodb:// أو mongodb+srv://'
        }),
    JWT_SECRET: z
        .string()
        .min(32, { error: 'JWT_SECRET يجب أن يكون بطول 32 حرفاً على الأقل.' })
        .refine((v) => !WEAK_SECRETS.has(v.trim().toLowerCase()), {
            error: 'JWT_SECRET قيمة تجريبية ضعيفة غير مسموح بها.'
        }),
    AUTOMATION_API_KEY: z.string().optional().default(''),
    ALLOWED_ORIGINS: z.string().optional().default(''),
    PUBLIC_API_URL: z.string().optional().default(''),
    PUBLIC_WEB_URL: z.string().optional().default(''),
    PLATFORM_PUBLIC_URL: z.string().optional().default(''),
    TRUST_PROXY: z.string().optional().default('')
});

const parsedEnv = envSchema.safeParse(process.env);
if (!parsedEnv.success) {
    console.error('🚨 خطأ قاتل في إعدادات البيئة عند الإقلاع:');
    for (const issue of parsedEnv.error.issues) {
        console.error(`  - ${issue.path.join('.') || 'ENV'}: ${issue.message}`);
    }
    process.exit(1);
}

const env = parsedEnv.data;
const isProd = env.NODE_ENV === 'production';

if (env.AUTOMATION_API_KEY && env.AUTOMATION_API_KEY.trim().length < 32) {
    console.error('🚨 خطأ قاتل: AUTOMATION_API_KEY مُعرَّف لكنه أقصر من 32 حرفاً.');
    process.exit(1);
}

const normalizeOrigin = (origin) => String(origin || '').trim().replace(/\/+$/, '');

if (isProd) {
    const prodErrors = [];
    if (env.AUTOMATION_API_KEY.trim().length < 32) {
        prodErrors.push('AUTOMATION_API_KEY مطلوب بطول 32 حرفاً على الأقل في الإنتاج.');
    }

    const rawOrigins = env.ALLOWED_ORIGINS
        .split(',')
        .map(normalizeOrigin)
        .filter(Boolean);

    if (rawOrigins.length === 0) {
        prodErrors.push('ALLOWED_ORIGINS مطلوب في الإنتاج.');
    } else if (rawOrigins.includes('*')) {
        prodErrors.push('لا يُسمح باستخدام wildcard (*) داخل ALLOWED_ORIGINS في الإنتاج.');
    } else {
        const invalidOrigin = rawOrigins.find(
            (o) => !isSafeUrl(o, { allowRelative: false, allowEmpty: false })
        );
        if (invalidOrigin) {
            prodErrors.push(`نطاق CORS غير آمن أو غير صالح في الإنتاج: ${invalidOrigin}`);
        }
    }

    const apiBase = (env.PUBLIC_API_URL || env.PLATFORM_PUBLIC_URL).trim();
    const webBase = (env.PUBLIC_WEB_URL || env.PLATFORM_PUBLIC_URL).trim();
    if (!apiBase || !isSafeUrl(apiBase, { allowRelative: false, allowEmpty: false })) {
        prodErrors.push('PUBLIC_API_URL (أو PLATFORM_PUBLIC_URL) يجب أن يكون رابط HTTPS صالحاً في الإنتاج.');
    }
    if (!webBase || !isSafeUrl(webBase, { allowRelative: false, allowEmpty: false })) {
        prodErrors.push('PUBLIC_WEB_URL (أو PLATFORM_PUBLIC_URL) يجب أن يكون رابط HTTPS صالحاً في الإنتاج.');
    }
    if (prodErrors.length > 0) {
        console.error('🚨 خطأ قاتل في إعدادات الإنتاج:');
        for (const msg of prodErrors) console.error(`  - ${msg}`);
        process.exit(1);
    }
}

const authRoutes = require('./routes/authRoutes');
const accountRoutes = require('./routes/accountRoutes');
const contentRoutes = require('./routes/contentRoutes');
const superAdminRoutes = require('./routes/superAdminRoutes');
const adminRoutes = require('./routes/adminRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const mediaRoutes = require('./routes/mediaRoutes');
const xerivMediaRoutes = require('./routes/xerivMediaRoutes');

const parseTrustProxy = (raw) => {
    const value = String(raw || '').trim();
    if (!value) return isProd ? 1 : false;
    if (value === 'true') return true;
    if (value === 'false') return false;
    if (/^\d+$/.test(value)) return Number(value);
    return value;
};

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', parseTrustProxy(env.TRUST_PROXY));

// 2. ترويسات الأمان الصارمة
app.use(
    helmet({
        crossOriginResourcePolicy: { policy: 'cross-origin' },
        frameguard: { action: 'deny' },
        noSniff: true,
        referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
        hsts: isProd
            ? { maxAge: 31536000, includeSubDomains: true, preload: true }
            : false,
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'none'"],
                frameAncestors: ["'none'"]
            }
        }
    })
);

// 3. قائمة نطاقات CORS المسموحة صراحةً (دون wildcard مع credentials)
const allowedOrigins = new Set(
    (
        env.ALLOWED_ORIGINS ||
        (isProd ? '' : 'http://localhost:5173,http://127.0.0.1:5173')
    )
        .split(',')
        .map(normalizeOrigin)
        .filter((o) => o && o !== '*')
);

app.use(
    cors({
        origin: (origin, cb) => {
            if (!origin) return cb(null, true); // طلبات السيرفر المباشرة
            if (allowedOrigins.has(normalizeOrigin(origin))) return cb(null, true);
            const err = new Error('مصدر الطلب (Origin) غير مسموح به عبر CORS.');
            err.statusCode = 403;
            err.expose = true;
            return cb(err);
        },
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key'],
        credentials: true
    })
);

// 4. تقليص حجم الطلب العام
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: false, limit: '2mb' }));

// فحص صحة الخادم (دون تسريب أي أسرار أو إصدارات)
app.get('/health', (_req, res) => {
    const connected = mongoose.connection.readyState === 1;
    return res.status(connected ? 200 : 503).json({
        success: connected,
        status: connected ? 'ok' : 'degraded',
        db: connected ? 'connected' : 'disconnected'
    });
});

// 5. تقديم الملفات الثابتة بأمان (الصور فقط داخل /uploads)
const SAFE_UPLOAD_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const SAFE_DYNAMIC_MEDIA_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.mp4', '.webm']);

const makeStaticGuard = (allowedExts, cspValue) => (req, res, next) => {
    const rawPath = req.path || '';
    const ext = path.extname(rawPath).toLowerCase();
    if (
        rawPath.includes('\0') ||
        /%00/i.test(rawPath) ||
        rawPath.includes('..') ||
        !ext ||
        !allowedExts.has(ext)
    ) {
        return res.status(403).end();
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', cspValue);
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    return next();
};

app.use(
    '/uploads',
    makeStaticGuard(SAFE_UPLOAD_EXT, "default-src 'none'; img-src 'self'; sandbox"),
    express.static(path.join(__dirname, 'uploads'), {
        dotfiles: 'deny',
        index: false,
        maxAge: '7d'
    })
);

app.use(
    '/dynamic_media',
    makeStaticGuard(
        SAFE_DYNAMIC_MEDIA_EXT,
        "default-src 'none'; img-src 'self'; media-src 'self'; sandbox"
    ),
    express.static(path.join(__dirname, 'public', 'dynamic_media'), {
        dotfiles: 'deny',
        index: false,
        maxAge: '7d'
    })
);

// 6. Rate Limiting + حارس المفاتيح (Express 5) + تعقيم body على /api
app.use('/api', globalLimiter, guardRequestKeys, sanitizeBody);

app.use('/api/media', mediaRoutes);
app.use('/api/xeriv-media', xerivMediaRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/account', accountRoutes);
app.use('/api/admin', adminRoutes);
app.use(['/api/superadmin', '/api/super-admin'], superAdminRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/content', contentRoutes);
// يُبقى مؤقتاً حتى ترحيل الواجهات القديمة إلى /api/content/*
app.use('/api', contentRoutes);

// 7. 404 ومعالج أخطاء عام (دون تسريب stack أو تفاصيل داخلية بالإنتاج)
app.use((_req, res) => {
    res.status(404).json({ success: false, error: 'المسار المطلوب غير موجود.' });
});

app.use((err, req, res, _next) => {
    if (err?.type === 'entity.parse.failed') {
        return res.status(400).json({ success: false, error: 'صيغة JSON غير صالحة.' });
    }
    if (err?.type === 'entity.too.large') {
        return res.status(413).json({ success: false, error: 'حجم البيانات يتجاوز الحد المسموح به.' });
    }
    const status = Number(err?.statusCode || err?.status || 500);
    if (status >= 500 || Number.isNaN(status)) {
        console.error('❌ Unhandled Server Error:', {
            method: req?.method,
            path: req?.path,
            message: err?.message,
            stack: isProd ? undefined : err?.stack
        });
        return res.status(500).json({ success: false, error: 'حدث خطأ داخلي في الخادم.' });
    }
    return res.status(status).json({
        success: false,
        error: err?.expose || !isProd ? err?.message || 'طلب غير صالح.' : 'طلب غير صالح.'
    });
});

let httpServer = null;
let isShuttingDown = false;

const gracefulShutdown = async (signal) => {
    if (isShuttingDown) return;
    isShuttingDown = true;
    console.log(`🛑 تم استلام ${signal} — جارٍ الإغلاق الآمن...`);

    const forceTimer = setTimeout(() => {
        console.error('⏱️ انتهت مهلة الإغلاق الآمن؛ إنهاء إجباري.');
        process.exit(1);
    }, 10000);
    forceTimer.unref();

    try {
        if (httpServer) {
            await new Promise((resolve) => httpServer.close(resolve));
        }
        if (mongoose.connection.readyState !== 0) {
            await mongoose.connection.close();
        }
        console.log('✅ تم إغلاق الخادم وقاعدة البيانات بأمان.');
        process.exit(0);
    } catch (err) {
        console.error('❌ خطأ أثناء الإغلاق الآمن:', err.message);
        process.exit(1);
    }
};

process.on('SIGTERM', () => void gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => void gracefulShutdown('SIGINT'));
process.on('unhandledRejection', (reason) => {
    console.error('🚨 Unhandled Rejection:', reason instanceof Error ? reason.message : reason);
});
process.on('uncaughtException', (err) => {
    console.error('🚨 Uncaught Exception:', err.message);
    void gracefulShutdown('uncaughtException');
});

mongoose
    .connect(env.MONGO_URI, {
        serverSelectionTimeoutMS: 30000,
        socketTimeoutMS: 45000
    })
    .then(() => {
        console.log('✅ Connected to XERIV Database (MongoDB)');
        httpServer = app.listen(env.PORT, () => {
            console.log(`🚀 XERIV Hardened Backend running on port ${env.PORT} (${env.NODE_ENV})`);
        });
    })
    .catch((err) => {
        console.error('❌ MongoDB Connection Error:', err.message);
        process.exit(1);
    });