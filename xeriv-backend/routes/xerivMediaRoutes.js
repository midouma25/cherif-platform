
// xeriv-platform/routes/xerivMediaRoutes.js
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const MEDIA_DIR = path.join(__dirname, '..', 'public', 'dynamic_media');
const MANIFEST_PATH = path.join(__dirname, '..', 'data', 'xeriv_media_manifest.json');

[MEDIA_DIR, path.dirname(MANIFEST_PATH)].forEach((dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, MEDIA_DIR),
  filename: (_, file, cb) => {
    const ext = path.extname(file.originalname) || '.mp4';
    cb(null, `${file.fieldname}_${Date.now()}${ext}`);
  }
});
const upload = multer({ storage, limits: { fileSize: 300 * 1024 * 1024 } });

// قائمة المشتركين في البث اللحظي (SSE) لتحديث صفحات XERIV المفتوحة فوراً
const sseClients = new Set();

function readManifest() {
  if (!fs.existsSync(MANIFEST_PATH)) return { activeSlots: {}, history: [] };
  try {
    return JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  } catch {
    return { activeSlots: {}, history: [] };
  }
}

function writeManifest(data) {
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(data, null, 2), 'utf8');
  // إشعار جميع الصفحات المفتوحة بالتغيير فوراً
  const payload = `data: ${JSON.stringify({ type: 'MANIFEST_UPDATED', activeSlots: data.activeSlots })}\n\n`;
  sseClients.forEach((client) => client.write(payload));
}

// 1. جلب الحالة النشطة لجميع منافذ XERIV
router.get('/manifest', (_, res) => {
  const manifest = readManifest();
  res.json({ success: true, activeSlots: manifest.activeSlots, history: manifest.history.slice(0, 25) });
});

// 2. قناة البث اللحظي (SSE) للواجهات
router.get('/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  sseClients.add(res);
  req.on('close', () => sseClients.delete(res));
});

// 3. استقبال الفيديو أو الصورة من AutoFactory وتبديلها تلقائياً في الصفحة المستهدفة
router.post(
  '/publish',
  upload.fields([
    { name: 'media', maxCount: 1 },
    { name: 'poster', maxCount: 1 }
  ]),
  (req, res) => {
    try {
      const mediaFile = req.files?.media?.[0];
      if (!mediaFile) return res.status(400).json({ success: false, error: 'ملف الوسائط مفقود' });

      const posterFile = req.files?.poster?.[0];
      const {
        targetSlot = 'landing_hero',
        mediaType = 'video',
        title = '',
        linkedCourseSlug = '',
        ctaText = '',
        ctaLink = ''
      } = req.body;

      const assetRecord = {
        id: `asset_${Date.now()}`,
        targetSlot,
        mediaType,
        mediaUrl: `/dynamic_media/${mediaFile.filename}`,
        posterUrl: posterFile ? `/dynamic_media/${posterFile.filename}` : `/dynamic_media/${mediaFile.filename}`,
        title,
        linkedCourseSlug,
        ctaText,
        ctaLink,
        publishedAt: new Date().toISOString()
      };

      const manifest = readManifest();
      manifest.activeSlots[targetSlot] = assetRecord;
      manifest.history.unshift(assetRecord);
      manifest.history = manifest.history.slice(0, 50);

      writeManifest(manifest);

      res.json({ success: true, asset: assetRecord });
    } catch (err) {
      console.error('xeriv-media publish error:', err.message);
      res.status(500).json({ success: false, error: 'فشل تحديث الوسائط في XERIV' });
    }
  }
);

// 4. التراجع الفوري (Rollback) إلى أي فيديو أو صورة سابقة في نفس المنفذ
router.post('/rollback/:assetId', (req, res) => {
  const manifest = readManifest();
  const target = manifest.history.find((item) => item.id === req.params.assetId);
  if (!target) return res.status(404).json({ success: false, error: 'النسخة غير موجودة' });

  manifest.activeSlots[target.targetSlot] = { ...target, restoredAt: new Date().toISOString() };
  writeManifest(manifest);
  res.json({ success: true, asset: manifest.activeSlots[target.targetSlot] });
});

module.exports = router;