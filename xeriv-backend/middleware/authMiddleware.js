const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');
const { timingSafeEqualString } = require('./securityMiddleware');

const JWT_ALGORITHM = 'HS256';
const JWT_ISSUER = process.env.JWT_ISSUER || 'xeriv-api';
const JWT_AUDIENCE = process.env.JWT_AUDIENCE || 'xeriv-web';

const signUserToken = (user) => {
    const role = user.role || 'client';
    const expiresIn =
        role === 'admin' || role === 'superadmin'
            ? process.env.JWT_ADMIN_EXPIRES_IN || '12h'
            : process.env.JWT_CLIENT_EXPIRES_IN || '7d';

    return jwt.sign(
        {
            id: String(user._id),
            role,
            tv: Number.isInteger(user.tokenVersion) ? user.tokenVersion : 0
        },
        process.env.JWT_SECRET,
        {
            algorithm: JWT_ALGORITHM,
            issuer: JWT_ISSUER,
            audience: JWT_AUDIENCE,
            expiresIn
        }
    );
};

const extractBearerToken = (req) => {
    const authHeader = req.headers.authorization;
    if (typeof authHeader !== 'string') return null;
    const match = authHeader.match(/^Bearer\s+(\S+)$/i);
    return match ? match[1].trim() : null;
};

const verifyActiveSession = async (token) => {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
        algorithms: [JWT_ALGORITHM],
        issuer: JWT_ISSUER,
        audience: JWT_AUDIENCE
    });

    if (!decoded || typeof decoded !== 'object' || !Number.isInteger(decoded.tv)) {
        return {
            ok: false,
            status: 401,
            code: 'INVALID_TOKEN',
            error: 'جلسة الدخول منتهية أو غير صالحة.'
        };
    }

    const userId = String(decoded.id || '').trim();
    if (!mongoose.Types.ObjectId.isValid(userId)) {
        return {
            ok: false,
            status: 401,
            code: 'INVALID_TOKEN',
            error: 'جلسة الدخول منتهية أو غير صالحة.'
        };
    }

    const user = await User.findById(userId)
        .select('role isActive tokenVersion')
        .lean();

    if (!user) {
        return {
            ok: false,
            status: 401,
            code: 'ACCOUNT_NOT_FOUND',
            error: 'الحساب غير موجود أو تم حذفه.'
        };
    }

    if (user.isActive === false) {
        return {
            ok: false,
            status: 403,
            code: 'ACCOUNT_SUSPENDED',
            error: 'تم تعليق هذا الحساب من قبل الإدارة.'
        };
    }

    const currentTv = Number.isInteger(user.tokenVersion) ? user.tokenVersion : 0;
    if (decoded.tv !== currentTv) {
        return {
            ok: false,
            status: 401,
            code: 'SESSION_REVOKED',
            error: 'تم إنهاء هذه الجلسة بعد تحديث إعدادات الأمان. يرجى تسجيل الدخول مجدداً.'
        };
    }

    return {
        ok: true,
        reqUser: {
            id: String(user._id),
            role: user.role || 'client',
            tv: currentTv
        }
    };
};

const protect = async (req, res, next) => {
    const token = extractBearerToken(req);
    if (!token) {
        return res.status(401).json({
            success: false,
            code: 'TOKEN_MISSING',
            error: 'غير مصرح بالدخول، التوكن مفقود.'
        });
    }

    try {
        const check = await verifyActiveSession(token);
        if (!check.ok) {
            return res.status(check.status).json({
                success: false,
                code: check.code,
                error: check.error
            });
        }
        req.user = check.reqUser;
        next();
    } catch (error) {
        if (
            error.name === 'JsonWebTokenError' ||
            error.name === 'TokenExpiredError' ||
            error.name === 'NotBeforeError'
        ) {
            return res.status(401).json({
                success: false,
                code: 'INVALID_TOKEN',
                error: 'جلسة الدخول منتهية أو غير صالحة.'
            });
        }
        console.error('❌ Auth Middleware Error:', error.message);
        return res.status(500).json({
            success: false,
            error: 'تعذر التحقق من جلسة الدخول حالياً.'
        });
    }
};

const optionalProtect = async (req, _res, next) => {
    const token = extractBearerToken(req);
    if (!token) return next();
    try {
        const check = await verifyActiveSession(token);
        req.user = check.ok ? check.reqUser : null;
    } catch {
        req.user = null;
    }
    next();
};

const adminOrSuper = (req, res, next) => {
    if (req.user && (req.user.role === 'admin' || req.user.role === 'superadmin')) {
        return next();
    }
    return res.status(403).json({ success: false, error: 'صلاحيات الإدارة مطلوبة.' });
};

const superAdminOnly = (req, res, next) => {
    if (req.user && req.user.role === 'superadmin') {
        return next();
    }
    return res.status(403).json({ success: false, error: 'صلاحيات السوبر أدمن مطلوبة.' });
};

// يسمح فقط بـ (مفتاح X-API-Key صحيح لـ AutoFactory) أو (جلسة Admin / SuperAdmin فعّالة)
const protectOrAutomation = (req, res, next) => {
    const rawKey = req.headers['x-api-key'];
    if (rawKey !== undefined) {
        const expected = process.env.AUTOMATION_API_KEY || '';
        const provided = typeof rawKey === 'string' ? rawKey.trim() : '';
        if (expected.length < 32 || !timingSafeEqualString(provided, expected)) {
            return res.status(401).json({
                success: false,
                code: 'INVALID_API_KEY',
                error: 'مفتاح الأتمتة غير صالح.'
            });
        }
        req.user = null;
        req.isAutomation = true;
        return next();
    }
    return protect(req, res, () => adminOrSuper(req, res, next));
};

module.exports = {
    protect,
    optionalProtect,
    adminOrSuper,
    adminOnly: adminOrSuper,
    superAdminOnly,
    protectOrAutomation,
    signUserToken
};