const mongoose = require('mongoose');

const articleSchema = new mongoose.Schema({
    articleTitle: { type: String, required: true },
    articleExcerpt: { type: String, required: true },
    sections: [{
        heading: { type: String },
        body: { type: String }
    }],
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    authorName: { type: String, default: 'XERIV AutoFactory' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Article', articleSchema);