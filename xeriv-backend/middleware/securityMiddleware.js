const crypto = require('crypto');
const rateLimit = require('express-rate-limit');

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const COMMON_WEAK_PASSWORDS = new Set([
    '123456', '12345678', '123456789', '1234567890',
    'password', 'password1', 'password123', 'qwerty123',
    'admin123', 'xeriv123', '00000000', '11111111', 'letmein123'
]);

const isPlainObject = (val) => {
    if (!val || typeof val !== 'object' || Array.isArray(val)) return false;
    const proto = Object.getPrototypeOf(val);
    return proto === Object.prototype || proto === null;
};

// تعقيم عميق لـ req.body لمنع NoSQL Injection و Prototype Pollution (متوافق مع Express 5)
const sanitizeValue = (value, depth = 0) => {
    if (depth > 15) {
        const err = new Error('بنية البيانات المتداخلة تتجاوز الحد المسموح.');
        err.statusCode = 400;
        throw err;
    }
    if (Array.isArray(value)) {
        return value.map((item) => sanitizeValue(item, depth + 1));
    }
    if (isPlainObject(value)) {
        const clean = {};
        for (const [key, val] of Object.entries(value)) {
            if (FORBIDDEN_KEYS.has(key) || key.startsWith('$') || key.includes('.')) {
                continue;
            }
            clean[key] = sanitizeValue(val, depth + 1);
        }
        return clean;
    }
    return value;
};

const sanitizeBody = (req, res, next) => {
    try {
        if (req.body && typeof req.body === 'object') {
            req.body = sanitizeValue(req.body);
        }
        next();
    } catch (err) {
        return res.status(err.statusCode || 400).json({
            success: false,
            error: err.message || 'صيغة الطلب غير صالحة.'
        });
    }
};

// مقارنة آمنة ضد Timing Attacks لمفاتيح API
const timingSafeEqualString = (provided, expected) => {
    if (typeof provided !== 'string' || typeof expected !== 'string') return false;
    if (!provided || !expected) return false;
    const a = crypto.createHash('sha256').update(provided).digest();
    const b = crypto.createHash('sha256').update(expected).digest();
    return crypto.timingSafeEqual(a, b);
};

// التحقق الصارم من أمان الروابط (لمنع javascript: و data: XSS)
const isSafeUrl = (raw, { allowRelative = false, allowEmpty = true } = {}) => {
    if (raw === null || raw === undefined || raw === '') return allowEmpty;
    if (typeof raw !== 'string') return false;
    const value = raw.trim();
    if (!value) return allowEmpty;
    if (/[\r\n\0\\]/.test(value)) return false;

    if (allowRelative && value.startsWith('/') && !value.startsWith('//')) {
        return true;
    }

    try {
        const parsed = new URL(value);
        if (parsed.protocol === 'https:') return true;
        const isDev = process.env.NODE_ENV !== 'production';
        if (
            isDev &&
            parsed.protocol === 'http:' &&
            (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
        ) {
            return true;
        }
        return false;
    } catch {
        return false;
    }
};

// سياسة كلمات المرور القوية (أشد لحسابات الإدارة)
const validateStrongPassword = (password, { role = 'client', email = '' } = {}) => {
    if (typeof password !== 'string') {
        return { ok: false, error: 'صيغة كلمة المرور غير صالحة.' };
    }
    const isPrivileged = role === 'admin' || role === 'superadmin';
    const minLen = isPrivileged ? 12 : 10;
    const maxLen = 128;

    if (!password.trim()) {
        return { ok: false, error: 'لا يمكن أن تتكون كلمة المرور من مسافات فقط.' };
    }
    if (password.length < minLen || password.length > maxLen) {
        return {
            ok: false,
            error: `يجب أن تتكون كلمة المرور من ${minLen} إلى ${maxLen} حرفاً.`
        };
    }
    const lower = password.toLowerCase();
    if (COMMON_WEAK_PASSWORDS.has(lower)) {
        return { ok: false, error: 'كلمة المرور شائعة جداً وسهلة التخمين.' };
    }
    const emailLocal = String(email || '').split('@')[0].trim().toLowerCase();
    if (emailLocal.length >= 4 && lower.includes(emailLocal)) {
        return { ok: false, error: 'لا يجب أن تحتوي كلمة المرور على جزء من بريدك الإلكتروني.' };
    }
    if (isPrivileged && password.length < 16) {
        const classes = [
            /[a-z]/.test(password),
            /[A-Z]/.test(password),
            /\d/.test(password),
            /[^a-zA-Z0-9]/.test(password)
        ].filter(Boolean).length;
        if (classes < 3) {
            return {
                ok: false,
                error: 'لحسابات الإدارة، يجب استخدام 3 أصناف على الأقل (أحرف كبيرة، صغيرة، أرقام، رموز).'
            };
        }
    }
    return { ok: true };
};

// مولّد مفاتيح تراخيص عشوائي مشفّر بالكامل (بدون Math.random)
const generateLicenseKey = () => {
    const seg = () => crypto.randomBytes(2).toString('hex').toUpperCase();
    const year = new Date().getUTCFullYear();
    return `XRV-${seg()}-${seg()}-${seg()}-${year}`;
};

// تسجيل تدقيق أمني موحد مع IP و User-Agent
const writeAuditLog = async (AuditLog, { req, actor, action, target, status = 'success', metadata = null }) => {
    if (!AuditLog) return;
    try {
        await AuditLog.create({
            actorId: actor?._id || actor?.id || null,
            actorName: String(actor?.fullName || (req?.isAutomation ? 'XERIV AutoFactory' : 'System')).slice(0, 120),
            actorEmail: String(actor?.email || '').slice(0, 160),
            actorRole: String(actor?.role || (req?.isAutomation ? 'automation' : 'system')).slice(0, 40),
            action: String(action || '').slice(0, 200),
            target: String(target || '').slice(0, 240),
            status,
            ip: String(req?.ip || '').slice(0, 64),
            userAgent: String(req?.headers?.['user-agent'] || '').slice(0, 240),
            metadata
        });
    } catch (err) {
        console.error('⚠️ AuditLog write failed:', err.message);
    }
};

// محددات معدل الطلبات (Rate Limiters)
const makeLimiter = (windowMs, max, message, skipSuccessfulRequests = false) =>
    rateLimit({
        windowMs,
        max,
        skipSuccessfulRequests,
        standardHeaders: true,
        legacyHeaders: false,
        message: { success: false, error: message }
    });

const globalLimiter = makeLimiter(15 * 60 * 1000, 300, 'تم تجاوز عدد الطلبات المسموح. حاول لاحقاً.');
const authLimiter = makeLimiter(15 * 60 * 1000, 12, 'محاولات دخول كثيرة جداً. يرجى الانتظار 15 دقيقة.', true);
const registerLimiter = makeLimiter(60 * 60 * 1000, 10, 'تم تجاوز حد إنشاء الحسابات من هذا العنوان.');
const sensitiveLimiter = makeLimiter(15 * 60 * 1000, 10, 'طلبات أمنية كثيرة. انتظر قليلاً ثم أعد المحاولة.');
const uploadLimiter = makeLimiter(60 * 60 * 1000, 20, 'تم تجاوز حد رفع الملفات المسموح به في الساعة.');
const aiEnrichLimiter = makeLimiter(60 * 60 * 1000, 10, 'تم تجاوز حد طلبات المعالجة بالذكاء الاصطناعي.');

module.exports = {
    sanitizeBody,
    sanitizeValue,
    timingSafeEqualString,
    isSafeUrl,
    validateStrongPassword,
    generateLicenseKey,
    writeAuditLog,
    globalLimiter,
    authLimiter,
    registerLimiter,
    sensitiveLimiter,
    uploadLimiter,
    aiEnrichLimiter
};