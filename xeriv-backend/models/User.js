const mongoose = require('mongoose');
const { isSafeUrl } = require('../middleware/securityMiddleware');

const courseProgressSchema = new mongoose.Schema(
    {
        itemId: { type: String, required: true, trim: true, maxlength: 128 },
        itemSlug: { type: String, default: '', trim: true, maxlength: 200 },
        itemType: { type: String, enum: ['course', 'deck'], required: true },
        completedModules: {
            type: [Number],
            default: [],
            validate: {
                validator: (arr) =>
                    Array.isArray(arr) &&
                    arr.length <= 200 &&
                    arr.every((n) => Number.isInteger(n) && n >= 0 && n <= 200),
                message: 'فهارس الوحدات المكتملة غير صالحة.'
            }
        },
        totalModules: { type: Number, default: 0, min: 0, max: 200 },
        percent: { type: Number, default: 0, min: 0, max: 100 },
        lastAccessedAt: { type: Date, default: Date.now },
        completedAt: { type: Date, default: null }
    },
    { _id: false, strict: true }
);

const userSchema = new mongoose.Schema(
    {
        fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 160 },
        password: {
            type: String,
            select: false,
            required: function () {
                return this.authProvider === 'local';
            }
        },
        googleId: {
            type: String,
            select: false,
            set: (v) => {
                if (v === null || v === undefined) return undefined;
                const s = String(v).trim();
                return s ? s : undefined;
            }
        },
        avatar: {
            type: String,
            default: '',
            trim: true,
            maxlength: 500,
            validate: {
                validator: function (v) {
                    if (typeof this?.isModified === 'function' && !this.isModified('avatar')) {
                        return true;
                    }
                    return isSafeUrl(v, { allowRelative: true, allowEmpty: true });
                },
                message: 'رابط الصورة غير صالح أو غير آمن.'
            }
        },
        authProvider: { type: String, enum: ['local', 'google', 'hybrid'], default: 'local' },
        role: { type: String, enum: ['client', 'admin', 'superadmin'], default: 'client' },
        isActive: { type: Boolean, default: true },
        companyName: { type: String, default: '', trim: true, maxlength: 120 },
        exp: { type: Number, default: 100, min: 0, max: 10000000 },
        passwordChangedAt: { type: Date, default: null },
        tokenVersion: { type: Number, default: 0, min: 0 },
        failedLoginAttempts: { type: Number, default: 0, min: 0 },
        lockUntil: { type: Date, default: null },
        lastLoginAt: { type: Date, default: null },
        licenses: [
            {
                systemName: { type: String, required: true, trim: true, maxlength: 150 },
                licenseKey: { type: String, required: true, trim: true, maxlength: 64 },
                status: { type: String, enum: ['active', 'suspended'], default: 'active' },
                issuedAt: { type: Date, default: Date.now }
            }
        ],
        savedArticles: {
            type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Article' }],
            default: []
        },
        readArticles: {
            type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Article' }],
            default: []
        },
        courseProgress: {
            type: [courseProgressSchema],
            default: []
        },
        createdAt: { type: Date, default: Date.now }
    },
    {
        strict: true,
        toJSON: {
            transform(_doc, ret) {
                delete ret.password;
                delete ret.googleId;
                delete ret.tokenVersion;
                delete ret.failedLoginAttempts;
                delete ret.lockUntil;
                delete ret.__v;
                return ret;
            }
        }
    }
);

userSchema.index(
    { googleId: 1 },
    { unique: true, partialFilterExpression: { googleId: { $type: 'string' } } }
);
userSchema.index(
    { 'licenses.licenseKey': 1 },
    { unique: true, partialFilterExpression: { 'licenses.licenseKey': { $type: 'string' } } }
);

module.exports = mongoose.model('User', userSchema);