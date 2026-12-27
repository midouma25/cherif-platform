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

const ArticleSchema = new mongoose.Schema(
    {
        title: { type: String, default: '', trim: true, maxlength: 260 },
        articleTitle: { type: String, required: true, trim: true, maxlength: 260 },
        slug: {
            type: String,
            index: true,
            sparse: true,
            trim: true,
            maxlength: 200,
            set: (v) => {
                if (v === null || v === undefined) return undefined;
                const s = String(v).trim();
                return s ? s : undefined;
            }
        },
        excerpt: { type: String, default: '', maxlength: 2000 },
        articleExcerpt: { type: String, default: '', maxlength: 2000 },
        category: { type: String, default: 'هندسة النظم التقنية', trim: true, maxlength: 120 },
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
        status: {
            type: String,
            enum: ['draft', 'published'],
            default: 'published'
        },
        readingTime: { type: Number, default: 5, min: 1, max: 600 },
        isFeatured: { type: Boolean, default: false },
        sections: { type: Array, default: [] },

        // نوع المحتوى الموحد (Pulse / Forge / Decks)
        contentType: {
            type: String,
            enum: ['article', 'crash_course', 'deck'],
            default: 'article'
        },
        studioType: { type: String, default: 'template_binary', trim: true, maxlength: 80 },

        // حقول XERIV Forge (الكراش كورسات)
        courseBlueprint: { type: mongoose.Schema.Types.Mixed, default: null },

        // حقول XERIV Mastery Courses & Decks (الكورسات التطبيقية والأدلة البصرية)
        topic: { type: String, default: '', maxlength: 260 },
        triggerKeyword: { type: String, default: 'XERIV', trim: true, maxlength: 80 },
        caption: { type: String, default: '', maxlength: 3000 },
        coverImage: {
            type: String,
            default: '',
            trim: true,
            maxlength: 1000,
            validate: safeUrlValidator('coverImage')
        },
        slides: { type: Array, default: [] },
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
        course: { type: mongoose.Schema.Types.Mixed, default: null },
        courseMode: { type: String, default: 'build_track', trim: true, maxlength: 80 },
        strategyType: { type: String, default: 'custom', trim: true, maxlength: 80 },
        targetOutcome: { type: String, default: '', maxlength: 600 },
        modulesCount: { type: Number, default: 0, min: 0, max: 500 },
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
        views: { type: Number, default: 0, min: 0 },

        // حقول الإسناد والمؤلف
        author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
        authorId: { type: String, default: 'autofactory', maxlength: 120 },
        authorName: { type: String, default: 'XERIV AutoFactory', trim: true, maxlength: 120 },
        assignedBy: { type: String, default: 'XERIV AutoFactory', trim: true, maxlength: 120 },
        publishedAt: { type: Date, default: null }
    },
    { timestamps: true, strict: true }
);

ArticleSchema.index({ status: 1, contentType: 1, isFeatured: -1, createdAt: -1 });
ArticleSchema.index({ contentType: 1, studioType: 1, status: 1, isFeatured: -1, createdAt: -1 });
ArticleSchema.index({ author: 1, contentType: 1, updatedAt: -1 });

module.exports = mongoose.model('Article', ArticleSchema);