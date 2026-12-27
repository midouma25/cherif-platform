const mongoose = require('mongoose');
const { isSafeUrl } = require('../middleware/securityMiddleware');

const safeUrlValidator = (fieldName) => ({
    validator: function (val) {
        if (typeof this?.isModified === 'function' && !this.isModified(fieldName)) {
            return true;
        }
        return isSafeUrl(val, { allowRelative: true, allowEmpty: true });
    },
    message: `رابط غير آمن في الحقل (${fieldName}).`
});

const deckSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true, maxlength: 260 },
        articleTitle: { type: String, trim: true, maxlength: 260 },
        slug: { type: String, required: true, unique: true, trim: true, maxlength: 200 },
        excerpt: { type: String, default: '', maxlength: 2000 },
        articleExcerpt: { type: String, default: '', maxlength: 2000 },
        topic: { type: String, default: '', maxlength: 260 },
        triggerKeyword: { type: String, default: '', index: true, trim: true, maxlength: 80 },
        caption: { type: String, default: '', maxlength: 3000 },
        category: { type: String, default: 'كورسات وأدلة XERIV التطبيقية', trim: true, maxlength: 120 },
        tags: {
            type: [String],
            default: [],
            validate: {
                validator: function (arr) {
                    if (typeof this?.isModified === 'function' && !this.isModified('tags')) {
                        return true;
                    }
                    return (
                        Array.isArray(arr) &&
                        arr.length <= 50 &&
                        arr.every((t) => typeof t === 'string' && t.length <= 100)
                    );
                },
                message: 'قائمة الوسوم تتجاوز الحد المسموح.'
            }
        },
        coverImage: {
            type: String,
            default: '',
            trim: true,
            maxlength: 1000,
            validate: safeUrlValidator('coverImage')
        },
        images: {
            type: [String],
            default: [],
            validate: {
                validator: function (arr) {
                    if (typeof this?.isModified === 'function' && !this.isModified('images')) {
                        return true;
                    }
                    return (
                        Array.isArray(arr) &&
                        arr.length <= 50 &&
                        arr.every(
                            (u) =>
                                typeof u === 'string' &&
                                u.length <= 1000 &&
                                isSafeUrl(u, { allowRelative: true, allowEmpty: true })
                        )
                    );
                },
                message: 'مصفوفة الصور تحتوي على رابط غير آمن أو تتجاوز الحد المسموح.'
            }
        },
        slides: { type: [mongoose.Schema.Types.Mixed], default: [] },

        // حقول التوحيد مع contentRoutes و superAdminRoutes و dashboardRoutes
        contentType: { type: String, enum: ['deck'], default: 'deck' },
        studioType: { type: String, default: 'visual_deck', trim: true, maxlength: 80 },
        isFeatured: { type: Boolean, default: false },
        views: { type: Number, default: 0, min: 0 },

        // هيكل الكورس التطبيقي (Zero-to-Hero Mastery Course)
        course: { type: mongoose.Schema.Types.Mixed, default: null },
        courseMode: { type: String, default: 'build_track', trim: true, maxlength: 80 },
        strategyType: { type: String, default: 'custom', trim: true, maxlength: 80 },
        targetOutcome: { type: String, default: '', maxlength: 600 },
        modulesCount: { type: Number, default: 0, min: 0, max: 500 },

        // التوافق العكسي مع المخططات السابقة
        blueprint: { type: mongoose.Schema.Types.Mixed, default: null },
        archetype: { type: String, default: 'build_track', trim: true, maxlength: 80 },

        isEnriched: { type: Boolean, default: false },
        enrichedProvider: { type: String, default: '', maxlength: 80 },
        enrichedAt: { type: Date, default: null },
        forgeCourseUrl: {
            type: String,
            default: null,
            maxlength: 1000,
            validate: safeUrlValidator('forgeCourseUrl')
        },
        pulseArticleUrl: {
            type: String,
            default: null,
            maxlength: 1000,
            validate: safeUrlValidator('pulseArticleUrl')
        },
        campaignDraft: { type: mongoose.Schema.Types.Mixed, default: null },
        status: { type: String, enum: ['draft', 'published'], default: 'published' },
        author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
        authorId: { type: String, default: 'autofactory', maxlength: 120 },
        authorName: { type: String, default: 'غربي محمد الشريف', trim: true, maxlength: 120 },
        assignedBy: { type: String, default: 'XERIV AutoFactory', trim: true, maxlength: 120 },
        publishedAt: { type: Date, default: Date.now }
    },
    { timestamps: true, strict: true }
);

deckSchema.index({ status: 1, isFeatured: -1, createdAt: -1 });
deckSchema.index({ author: 1, updatedAt: -1 });

module.exports = mongoose.model('Deck', deckSchema);