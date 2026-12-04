const mongoose = require('mongoose');

const deckSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true, trim: true },
    excerpt: { type: String, default: '' },
    topic: { type: String, default: '' },
    category: { type: String, default: 'أدلة التنفيذ البصرية' },
    tags: [{ type: String }],
    images: [{ type: String }], // روابط الصور أو Base64 للشرائح
    slides: [{ type: mongoose.Schema.Types.Mixed }], // بيانات الشرائح النصية إن وجدت
    status: { type: String, enum: ['draft', 'published'], default: 'published' },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    authorName: { type: String, default: 'XERIV AutoFactory' },
    publishedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Deck', deckSchema);