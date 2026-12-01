const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: ['client', 'admin', 'superadmin'], default: 'client' },
    isActive: { type: Boolean, default: true },
    companyName: { type: String, default: '' },
    exp: { type: Number, default: 100 },
    licenses: [{
        systemName: { type: String, required: true },
        licenseKey: { type: String, required: true },
        status: { type: String, enum: ['active', 'suspended'], default: 'active' },
        issuedAt: { type: Date, default: Date.now }
    }],
    savedArticles: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Article' }],
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);