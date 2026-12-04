const mongoose = require('mongoose');

const ArticleSchema = new mongoose.Schema(
    {
        articleTitle: { type: String, required: true, trim: true },
        slug: { type: String, index: true, sparse: true, trim: true },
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

        // حقول XERIV Decks (الأدلة البصرية)
// حقول XERIV Decks (الأدلة البصرية)
topic: { type: String, default: '' },
triggerKeyword: { type: String, default: 'XERIV' },
caption: { type: String, default: '' },
slides: { type: Array, default: [] },
images: { type: [String], default: [] },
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