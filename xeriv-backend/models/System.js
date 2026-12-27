const mongoose = require('mongoose');

const systemSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true, maxlength: 200 },
        category: { type: String, required: true, trim: true, maxlength: 120 },
        desc: { type: String, required: true, trim: true, maxlength: 3000 },
        results: { type: String, required: true, trim: true, maxlength: 600 },
        tech: {
            type: [String],
            default: [],
            validate: {
                validator: function (arr) {
                    if (typeof this?.isModified === 'function' && !this.isModified('tech')) {
                        return true;
                    }
                    return (
                        Array.isArray(arr) &&
                        arr.length <= 30 &&
                        arr.every((t) => typeof t === 'string' && t.length <= 80)
                    );
                },
                message: 'قائمة التقنيات تتجاوز الحد المسموح.'
            }
        },
        iconType: { type: String, enum: ['erp', 'bot', 'ai'], default: 'erp' },
        status: { type: String, enum: ['draft', 'published'], default: 'published' },
        author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        authorName: { type: String, required: true, trim: true, maxlength: 120 }
    },
    { timestamps: true, strict: true }
);

systemSchema.index({ status: 1, createdAt: -1 });
systemSchema.index({ author: 1, createdAt: -1 });

module.exports = mongoose.model('System', systemSchema);