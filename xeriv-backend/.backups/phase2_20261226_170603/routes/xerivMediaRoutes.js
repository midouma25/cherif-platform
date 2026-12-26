// xeriv-platform/routes/xerivMediaRoutes.js
const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');

const MANIFEST_PATH = path.join(__dirname, '..', 'data', 'xeriv_media_manifest.json');
if (!fs.existsSync(path.dirname(MANIFEST_PATH))) {
  fs.mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true });
}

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
  const payload = `data: ${JSON.stringify({ type: 'MANIFEST_UPDATED', activeSlots: data.activeSlots })}\n\n`;
  sseClients.forEach((client) => client.write(payload));
}

router.get('/manifest', (_, res) => {
  const manifest = readManifest();
  res.json({ success: true, activeSlots: manifest.activeSlots, history: manifest.history.slice(0, 25) });
});

router.get('/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  sseClients.add(res);
  req.on('close', () => sseClients.delete(res));
});

// استقبال رابط Cloudinary وتحديث المنفذ المستهدف فوراً
router.post('/publish', (req, res) => {
  try {
    const {
      targetSlot = 'landing_hero',
      mediaType = 'video',
      mediaUrl,
      posterUrl = '',
      cloudinaryPublicId = '',
      title = '',
      linkedCourseSlug = '',
      ctaText = '',
      ctaLink = ''
    } = req.body;

    if (!mediaUrl) {
      return res.status(400).json({ success: false, error: 'رابط Cloudinary مفقود' });
    }

    const assetRecord = {
      id: `asset_${Date.now()}`,
      targetSlot,
      mediaType,
      mediaUrl,
      posterUrl: posterUrl || mediaUrl,
      cloudinaryPublicId,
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
});

router.post('/rollback/:assetId', (req, res) => {
  const manifest = readManifest();
  const target = manifest.history.find((item) => item.id === req.params.assetId);
  if (!target) return res.status(404).json({ success: false, error: 'النسخة غير موجودة' });

  manifest.activeSlots[target.targetSlot] = { ...target, restoredAt: new Date().toISOString() };
  writeManifest(manifest);
  res.json({ success: true, asset: manifest.activeSlots[target.targetSlot] });
});

module.exports = router;