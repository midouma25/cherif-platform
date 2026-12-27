const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
    {
        actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
        actorName: { type: String, required: true, trim: true, maxlength: 120 },
        actorEmail: { type: String, default: '', trim: true, maxlength: 160 },
        actorRole: { type: String, required: true, trim: true, maxlength: 40 },
        action: { type: String, required: true, trim: true, maxlength: 200 },
        target: { type: String, required: true, trim: true, maxlength: 240 },
        status: { type: String, enum: ['success', 'failure', 'denied'], default: 'success' },
        ip: { type: String, default: '', trim: true, maxlength: 64 },
        userAgent: { type: String, default: '', trim: true, maxlength: 240 },
        metadata: { type: mongoose.Schema.Types.Mixed, default: null },
        createdAt: { type: Date, default: Date.now }
    },
    { strict: true }
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ actorId: 1, createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);