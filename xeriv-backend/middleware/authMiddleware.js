const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ success: false, error: 'غير مصرح بالدخول، التوكن مفقود.' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = {
            ...decoded,
            id: decoded.id || decoded._id || decoded.userId
        };
        next();
    } catch (error) {
        return res.status(401).json({ success: false, error: 'جلسة الدخول منتهية أو غير صالحة.' });
    }
};

const optionalProtect = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        try {
            const token = authHeader.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = {
                ...decoded,
                id: decoded.id || decoded._id || decoded.userId
            };
        } catch (error) {
            req.user = null;
        }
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

module.exports = {
    protect,
    optionalProtect,
    adminOrSuper,
    adminOnly: adminOrSuper,
    superAdminOnly
};