const mongoose = require('mongoose');

const ArticleSchema = new mongoose.Schema(
    {
        title: { type: String, default: '', trim: true },
        articleTitle: { type: String, required: true, trim: true },
        slug: { type: String, index: true, sparse: true, trim: true },
        excerpt: { type: String, default: '' },
        articleExcerpt: { type: String, default: '' },
        category: { type: String, default: 'هندسة النظم التقنية' },
        tags: { type: [String], default: [] },
        status: {
            type: String,
            enum: ['draft', 'published'],
            default: 'published'
        },
        readingTime: { type: Number, default: 5 },
        isFeatured: { type: Boolean, default: false },
        sections: { type: Array, default: [] },

        // نوع المحتوى الموحد (Pulse / Forge / Decks)
        contentType: {
            type: String,
            enum: ['article', 'crash_course', 'deck'],
            default: 'article'
        },
        studioType: { type: String, default: 'template_binary' },

        // حقول XERIV Forge (الكراش كورسات)
        courseBlueprint: { type: mongoose.Schema.Types.Mixed, default: null },

        // حقول XERIV Mastery Courses & Decks (الكورسات التطبيقية والأدلة البصرية)
        topic: { type: String, default: '' },
        triggerKeyword: { type: String, default: 'XERIV' },
        caption: { type: String, default: '' },
        coverImage: { type: String, default: '' },
        slides: { type: Array, default: [] },
        images: { type: [String], default: [] },
        course: { type: mongoose.Schema.Types.Mixed, default: null },
        courseMode: { type: String, default: 'build_track' },
        strategyType: { type: String, default: 'custom' },
        targetOutcome: { type: String, default: '' },
        modulesCount: { type: Number, default: 0 },
        blueprint: { type: mongoose.Schema.Types.Mixed, default: null },
        archetype: { type: String, default: 'build_track' },
        isEnriched: { type: Boolean, default: false },
        enrichedProvider: { type: String, default: '' },
        enrichedAt: { type: Date, default: null },

        forgeCourseUrl: { type: String, default: null },
        pulseArticleUrl: { type: String, default: null },
        campaignDraft: { type: mongoose.Schema.Types.Mixed, default: null },
        views: { type: Number, default: 0 },

        // حقول الإسناد والمؤلف
        author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
        authorId: { type: String, default: 'autofactory' },
        authorName: { type: String, default: 'XERIV AutoFactory' },
        assignedBy: { type: String, default: 'XERIV AutoFactory' }
    },
    { timestamps: true }
);

module.exports = mongoose.model('Article', ArticleSchema);