const mongoose = require('mongoose');

const deckSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    articleTitle: { type: String, trim: true },
    slug: { type: String, required: true, unique: true, index: true, trim: true },
    excerpt: { type: String, default: '' },
    articleExcerpt: { type: String, default: '' },
    topic: { type: String, default: '' },
    triggerKeyword: { type: String, default: '', index: true },
    caption: { type: String, default: '' },
    category: { type: String, default: 'كورسات وأدلة XERIV التطبيقية' },
    tags: [{ type: String }],
    coverImage: { type: String, default: '', trim: true },
    images: { type: [String], default: [] },
    slides: { type: [mongoose.Schema.Types.Mixed], default: [] },

    // هيكل الكورس التطبيقي الجديد (Zero-to-Hero Mastery Course)
    course: { type: mongoose.Schema.Types.Mixed, default: null },
    courseMode: { type: String, default: 'build_track' }, // 'build_track' | 'skill_bootcamp' | 'case_teardown' | 'tactical_playbook'
    strategyType: { type: String, default: 'custom' },
    targetOutcome: { type: String, default: '' },
    modulesCount: { type: Number, default: 0 },

    // التوافق العكسي مع المخططات السابقة
    blueprint: { type: mongoose.Schema.Types.Mixed, default: null },
    archetype: { type: String, default: 'build_track' },

    isEnriched: { type: Boolean, default: false },
    enrichedProvider: { type: String, default: '' },
    enrichedAt: { type: Date, default: null },
    forgeCourseUrl: { type: String, default: null },
    pulseArticleUrl: { type: String, default: null },
    status: { type: String, enum: ['draft', 'published'], default: 'published' },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    authorName: { type: String, default: 'غربي محمد الشريف' },
    publishedAt: { type: Date, default: Date.now }
  },
  { timestamps: true, strict: false }
);

module.exports = mongoose.model('Deck', deckSchema);