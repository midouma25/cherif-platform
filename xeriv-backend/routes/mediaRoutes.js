const express = require('express');
const multer = require('multer');
const sharp = require('sharp');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { protectOrAutomation } = require('../middleware/authMiddleware');
const {
    uploadLimiter,
    isSafeUrl,
    writeAuditLog
} = require('../middleware/securityMiddleware');

const router = express.Router();

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_FILES_COUNT = 10;
const MAX_INPUT_PIXELS = 25_000_000;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);

const uploadDir = path.join(__dirname, '..', 'uploads', 'decks');
fs.mkdirSync(uploadDir, { recursive: true });

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: MAX_FILE_BYTES,
        files: MAX_FILES_COUNT
    },
    fileFilter: (_req, file, cb) => {
        if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
            return cb(new Error('صيغة الملف غير مدعومة. المسموح به فقط: JPG أو PNG أو WebP.'));
        }
        return cb(null, true);
    }
});

const handleDeckFilesUpload = (req, res, next) => {
    upload.array('files', MAX_FILES_COUNT)(req, res, (err) => {
        if (!err) return next();
        if (err instanceof multer.MulterError) {
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.status(413).json({
                    success: false,
                    error: 'حجم أحد الملفات يتجاوز الحد المسموح به (5 ميجابايت لكل صورة).'
                });
            }
            if (err.code === 'LIMIT_FILE_COUNT') {
                return res.status(400).json({
                    success: false,
                    error: `الحد الأقصى هو ${MAX_FILES_COUNT} صور في الطلب الواحد.`
                });
            }
            return res.status(400).json({
                success: false,
                error: 'تعذر معالجة الملفات المرفوعة.'
            });
        }
        return res.status(400).json({
            success: false,
            error: err.message || 'صيغة الملف المرفوع غير صالحة.'
        });
    });
};

const buildPublicDeckUrl = (filename) => {
    const relativePath = `/uploads/decks/${filename}`;
    const configuredBase = String(process.env.PUBLIC_API_URL || '').trim().replace(/\/+$/, '');
    if (configuredBase && isSafeUrl(configuredBase, { allowRelative: false, allowEmpty: false })) {
        return `${configuredBase}${relativePath}`;
    }
    return relativePath;
};

const safeUnlinkAll = async (filePaths) => {
    await Promise.all(
        filePaths.map(async (fp) => {
            try { await fs.promises.unlink(fp); } catch {}
        })
    );
};

router.post('/upload', protectOrAutomation, uploadLimiter, handleDeckFilesUpload, async (req, res) => {
    if (!Array.isArray(req.files) || req.files.length === 0) {
        return res.status(400).json({ success: false, error: 'لم يتم إرفاق أي صور.' });
    }

    const resolvedDir = path.resolve(uploadDir);
    const writtenPaths = [];
    const urls = [];

    try {
        for (const file of req.files) {
            if (!file?.buffer) {
                throw Object.assign(new Error('بيانات الملف المرفوع فارغة أو غير صالحة.'), { statusCode: 400 });
            }

            let processed;
            try {
                processed = await sharp(file.buffer, {
                    limitInputPixels: MAX_INPUT_PIXELS,
                    animated: false
                })
                    .rotate()
                    .resize(2048, 2048, { fit: 'inside', withoutEnlargement: true })
                    .webp({ quality: 86 })
                    .toBuffer();
            } catch {
                throw Object.assign(
                    new Error('أحد الملفات المرفوعة ليس صورة صالحة أو أبعاده تتجاوز الحد الآمن.'),
                    { statusCode: 400 }
                );
            }

            const filename = `xeriv_${Date.now()}_${crypto.randomBytes(12).toString('hex')}.webp`;
            const targetPath = path.resolve(resolvedDir, filename);
            if (!targetPath.startsWith(resolvedDir + path.sep)) {
                throw Object.assign(new Error('مسار الحفظ غير صالح.'), { statusCode: 400 });
            }

            await fs.promises.writeFile(targetPath, processed, { flag: 'wx' });
            writtenPaths.push(targetPath);
            urls.push(buildPublicDeckUrl(filename));
        }

        const actor = req.isAutomation
            ? { fullName: 'XERIV AutoFactory', role: 'automation' }
            : (await User.findById(req.user.id).select('fullName email role').lean()) || {
                  id: req.user.id,
                  fullName: 'Admin',
                  role: req.user.role
              };

        await writeAuditLog(AuditLog, {
            req,
            actor,
            action: 'رفع وسائط أدلة بصرية',
            target: `${urls.length} صورة`,
            status: 'success',
            metadata: { count: urls.length }
        });

        return res.json({ success: true, urls });
    } catch (err) {
        await safeUnlinkAll(writtenPaths);
        const status = err?.statusCode === 400 ? 400 : 500;
        if (status >= 500) console.error('❌ Deck media upload error:', err.message);
        return res.status(status).json({
            success: false,
            error: status === 400 ? err.message : 'تعذر حفظ الصور المرفوعة.'
        });
    }
});

module.exports = router;