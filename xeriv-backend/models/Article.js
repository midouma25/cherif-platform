const mongoose = require('mongoose');

const ArticleSchema = new mongoose.Schema(
    {
        articleTitle: { type: String, required: true, trim: true },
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

        // حقول XERIV Forge (الكراش كورسات)
        contentType: {
            type: String,
            enum: ['article', 'crash_course'],
            default: 'article'
        },
        studioType: { type: String, default: 'template_binary' },
        courseBlueprint: { type: mongoose.Schema.Types.Mixed, default: null },

        // حقول الإسناد والمؤلف
        author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
        authorId: { type: String, default: 'autofactory' },
        authorName: { type: String, default: 'XERIV AutoFactory' },
        assignedBy: { type: String, default: 'XERIV AutoFactory' }
    },
    { timestamps: true }
);

module.exports = mongoose.model('Article', ArticleSchema);