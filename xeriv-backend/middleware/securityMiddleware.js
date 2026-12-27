const crypto = require('crypto');
const { rateLimit } = require('express-rate-limit');

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const BRACKET_DANGEROUS_RE = /\[\s*(\$|__proto__|constructor|prototype)/i;
const SENSITIVE_KEY_RE =
    /(pass(word)?|token|jwt|secret|api[-_]?key|authorization|credential|cookie|google[-_]?id)/i;

const COMMON_WEAK_PASSWORDS = new Set([
    '123456', '12345678', '123456789', '1234567890',
    'password', 'password1', 'password123', 'qwerty123', 'qwerty12345',
    'admin123', 'admin123456', 'administrator', 'xeriv123', 'xeriv2026',
    '00000000', '11111111', 'letmein123'
]);

const MAX_OBJECT_DEPTH = 15;
const MAX_KEYS_PER_CONTAINER = 500;

const isPlainObject = (val) => {
    if (!val || typeof val !== 'object' || Array.isArray(val)) return false;
    const proto = Object.getPrototypeOf(val);
    return proto === Object.prototype || proto === null;
};

const isDangerousKey = (key) => {
    if (typeof key !== 'string') return false;
    return (
        FORBIDDEN_KEYS.has(key) ||
        key.startsWith('$') ||
        key.includes('.') ||
        BRACKET_DANGEROUS_RE.test(key)
    );
};

// فحص عميق دون تعديل أو إعادة إسناد الكائن (متوافق تماماً مع Express 5)
const assertSafeKeys = (value, sourceLabel, depth = 0, seen = new WeakSet()) => {
    if (value === null || value === undefined || typeof value !== 'object') return;
    if (depth > MAX_OBJECT_DEPTH) {
        const err = new Error('بنية البيانات المتداخلة تتجاوز الحد المسموح.');
        err.statusCode = 400;
        err.code = 'NESTING_LIMIT_EXCEEDED';
        throw err;
    }
    if (seen.has(value)) return;
    seen.add(value);

    if (Array.isArray(value)) {
        if (value.length > MAX_KEYS_PER_CONTAINER) {
            const err = new Error('عدد عناصر المصفوفة يتجاوز الحد المسموح.');
            err.statusCode = 400;
            err.code = 'ARRAY_LIMIT_EXCEEDED';
            throw err;
        }
        for (const item of value) {
            assertSafeKeys(item, sourceLabel, depth + 1, seen);
        }
        return;
    }

    if (isPlainObject(value)) {
        const keys = Object.getOwnPropertyNames(value);
        if (keys.length > MAX_KEYS_PER_CONTAINER) {
            const err = new Error('عدد الحقول يتجاوز الحد المسموح.');
            err.statusCode = 400;
            err.code = 'KEY_LIMIT_EXCEEDED';
            throw err;
        }
        for (const key of keys) {
            if (isDangerousKey(key)) {
                const err = new Error(`تم رفض مفتاح غير آمن في ${sourceLabel}.`);
                err.statusCode = 400;
                err.code = 'DANGEROUS_KEY';
                throw err;
            }
            assertSafeKeys(value[key], sourceLabel, depth + 1, seen);
        }
    }
};

// يرفض المفاتيح الخطرة في body/query/params بـ 400 دون إعادة إسناد req.query أو req.params
const guardRequestKeys = (req, res, next) => {
    try {
        if (req.body && typeof req.body === 'object') {
            assertSafeKeys(req.body, 'جسم الطلب');
        }
        if (req.query && typeof req.query === 'object') {
            assertSafeKeys(req.query, 'معاملات الاستعلام');
        }
        if (req.params && typeof req.params === 'object') {
            assertSafeKeys(req.params, 'معاملات المسار');
        }
        return next();
    } catch (err) {
        return res.status(err.statusCode || 400).json({
            success: false,
            code: err.code || 'INVALID_REQUEST_KEYS',
            error: err.message || 'صيغة الطلب غير صالحة.'
        });
    }
};

// حارس إضافي يُستخدم على المسارات ذات معاملات (:id / :slug) لأن req.params يُملأ بعد مطابقة المسار
const guardParams = (req, res, next) => {
    try {
        if (req.params && typeof req.params === 'object') {
            assertSafeKeys(req.params, 'معاملات المسار');
        }
        return next();
    } catch (err) {
        return res.status(err.statusCode || 400).json({
            success: false,
            code: err.code || 'INVALID_PARAMS',
            error: err.message || 'معاملات المسار غير صالحة.'
        });
    }
};

// تعقيم عميق لـ req.body لمنع NoSQL Injection و Prototype Pollution (متوافق مع Express 5)
const sanitizeValue = (value, depth = 0) => {
    if (depth > MAX_OBJECT_DEPTH) {
        const err = new Error('بنية البيانات المتداخلة تتجاوز الحد المسموح.');
        err.statusCode = 400;
        throw err;
    }
    if (Array.isArray(value)) {
        return value.map((item) => sanitizeValue(item, depth + 1));
    }
    if (isPlainObject(value)) {
        const clean = {};
        for (const key of Object.getOwnPropertyNames(value)) {
            if (isDangerousKey(key)) continue;
            clean[key] = sanitizeValue(value[key], depth + 1);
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
        return next();
    } catch (err) {
        return res.status(err.statusCode || 400).json({
            success: false,
            error: err.message || 'صيغة الطلب غير صالحة.'
        });
    }
};

// وسيط تحقق موحد متوافق مع Zod 4 (يقرأ error.issues ولا يعيد إسناد req.query أو req.params)
const createZodValidator = ({ body, query, params } = {}) => (req, res, next) => {
    const apply = (schema, value, label) => {
        const result = schema.safeParse(value);
        if (!result.success) {
            const firstIssue = result.error?.issues?.[0];
            return {
                ok: false,
                error: firstIssue?.message || `بيانات ${label} غير صالحة.`
            };
        }
        return { ok: true, data: result.data };
    };

    if (params) {
        const check = apply(params, req.params, 'معاملات المسار');
        if (!check.ok) {
            return res.status(400).json({ success: false, code: 'VALIDATION_ERROR', error: check.error });
        }
        req.validatedParams = check.data;
    }

    if (query) {
        const check = apply(query, req.query, 'معاملات الاستعلام');
        if (!check.ok) {
            return res.status(400).json({ success: false, code: 'VALIDATION_ERROR', error: check.error });
        }
        req.validatedQuery = check.data;
    }

    if (body) {
        const check = apply(body, req.body ?? {}, 'جسم الطلب');
        if (!check.ok) {
            return res.status(400).json({ success: false, code: 'VALIDATION_ERROR', error: check.error });
        }
        req.validatedBody = check.data;
        req.body = check.data;
    }

    return next();
};

// مقارنة آمنة ضد Timing Attacks لمفاتيح API
const timingSafeEqualString = (provided, expected) => {
    if (typeof provided !== 'string' || typeof expected !== 'string') return false;
    if (!provided || !expected) return false;
    const a = crypto.createHash('sha256').update(provided).digest();
    const b = crypto.createHash('sha256').update(expected).digest();
    return crypto.timingSafeEqual(a, b);
};

// التحقق الصارم من أمان الروابط (لمنع javascript: و data: و vbscript: XSS)
const isSafeUrl = (raw, { allowRelative = false, allowEmpty = true } = {}) => {
    if (raw === null || raw === undefined || raw === '') return allowEmpty;
    if (typeof raw !== 'string') return false;
    const value = raw.trim();
    if (!value) return allowEmpty;
    if (/[\u0000-\u001F\u007F\\]/.test(value)) return false;
    if (value.startsWith('//')) return false;

    if (allowRelative && value.startsWith('/')) {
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

const getDefaultAllowedMediaHosts = () => {
    const raw = String(process.env.ALLOWED_MEDIA_HOSTS || 'res.cloudinary.com');
    return raw
        .split(',')
        .map((h) => h.trim().toLowerCase())
        .filter(Boolean);
};

const isAllowedMediaHost = (raw, allowedHosts = getDefaultAllowedMediaHosts()) => {
    if (!isSafeUrl(raw, { allowRelative: false, allowEmpty: false })) return false;
    try {
        const parsed = new URL(String(raw).trim());
        const host = parsed.hostname.toLowerCase();
        const isDev = process.env.NODE_ENV !== 'production';
        if (isDev && (host === 'localhost' || host === '127.0.0.1')) return true;
        return allowedHosts.includes(host);
    } catch {
        return false;
    }
};

const validateSafeImageUrl = (
    raw,
    { allowRelative = true, allowEmpty = true, allowedHosts = null } = {}
) => {
    if (raw === null || raw === undefined || raw === '') return allowEmpty;
    if (typeof raw !== 'string') return false;
    const value = raw.trim();
    if (!value) return allowEmpty;
    if (!isSafeUrl(value, { allowRelative, allowEmpty: false })) return false;
    if (value.startsWith('/')) return allowRelative;
    if (Array.isArray(allowedHosts) && allowedHosts.length > 0) {
        return isAllowedMediaHost(value, allowedHosts);
    }
    return true;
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

// إخفاء القيم الحساسة قبل حفظ metadata في AuditLog
const redactSensitiveMetadata = (value, depth = 0, seen = new WeakSet()) => {
    if (value === null || value === undefined) return value;
    if (typeof value === 'string') return value.slice(0, 500);
    if (typeof value === 'number' || typeof value === 'boolean') return value;
    if (value instanceof Date) return value.toISOString();
    if (typeof value !== 'object') return String(value).slice(0, 120);
    if (depth > 6) return '[MAX_DEPTH]';
    if (seen.has(value)) return '[CIRCULAR]';
    seen.add(value);

    if (Array.isArray(value)) {
        return value.slice(0, 20).map((item) => redactSensitiveMetadata(item, depth + 1, seen));
    }

    const clean = {};
    const keys = Object.getOwnPropertyNames(value).slice(0, 40);
    for (const key of keys) {
        if (FORBIDDEN_KEYS.has(key)) continue;
        if (SENSITIVE_KEY_RE.test(key)) {
            clean[key] = '[REDACTED]';
        } else {
            clean[key] = redactSensitiveMetadata(value[key], depth + 1, seen);
        }
    }
    return clean;
};

// تسجيل تدقيق أمني موحد مع IP و User-Agent وحذف الحقول الحساسة
const normalizeAuditStatus = (status) => {
    const s = String(status || '').trim().toLowerCase();
    if (s === 'success' || s === 'failure' || s === 'denied') return s;
    if (s === 'failed' || s === 'error' || s === 'err' || s === 'fail') return 'failure';
    if (s === 'blocked' || s === 'forbidden' || s === 'unauthorized' || s === 'rejected') return 'denied';
    return 'failure';
};

const writeAuditLog = async (
    AuditLog,
    { req, actor, action, target, status = 'success', metadata = null }
) => {
    if (!AuditLog) return;
    try {
        const safeMetadata = metadata ? redactSensitiveMetadata(metadata) : null;
        await AuditLog.create({
            actorId: actor?._id || actor?.id || null,
            actorName: String(
                actor?.fullName || (req?.isAutomation ? 'XERIV AutoFactory' : 'System')
            ).slice(0, 120),
            actorEmail: String(actor?.email || '').slice(0, 160),
            actorRole: String(
                actor?.role || (req?.isAutomation ? 'automation' : 'system')
            ).slice(0, 40),
            action: String(action || '').slice(0, 200),
            target: String(target || '').slice(0, 240),
            status: normalizeAuditStatus(status),
            ip: String(req?.ip || '').slice(0, 64),
            userAgent: String(req?.headers?.['user-agent'] || '').slice(0, 240),
            metadata: safeMetadata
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
    guardRequestKeys,
    guardParams,
    sanitizeBody,
    sanitizeValue,
    createZodValidator,
    timingSafeEqualString,
    isSafeUrl,
    isAllowedMediaHost,
    validateSafeImageUrl,
    validateStrongPassword,
    generateLicenseKey,
    redactSensitiveMetadata,
    writeAuditLog,
    globalLimiter,
    authLimiter,
    registerLimiter,
    sensitiveLimiter,
    uploadLimiter,
    aiEnrichLimiter
};