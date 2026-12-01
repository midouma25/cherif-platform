const mongoose = require('mongoose');

const systemSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    desc: { type: String, required: true },
    results: { type: String, required: true },
    tech: [{ type: String }],
    iconType: { type: String, enum: ['erp', 'bot', 'ai'], default: 'erp' },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    authorName: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('System', systemSchema);