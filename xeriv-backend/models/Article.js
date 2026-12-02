const mongoose = require('mongoose');

const sectionSchema = new mongoose.Schema({
    heading: { type: String, required: true },
    body: { type: String, required: true },
    codeSnippet: { type: String, default: '' },
    callout: { type: String, default: '' }
});

const articleSchema = new mongoose.Schema({
    articleTitle: { type: String, required: true, trim: true },
    articleExcerpt: { type: String, required: true, trim: true },
    category: { type: String, default: 'هندسة النظم التقنية' },
    tags: [{ type: String }],
    status: { type: String, enum: ['published', 'draft'], default: 'published' },
    isFeatured: { type: Boolean, default: false },
    readingTime: { type: Number, default: 5 },
    sections: [sectionSchema],
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    authorName: { type: String, default: 'XERIV AutoFactory' },
    assignedBy: { type: String, default: 'System' },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Article', articleSchema);