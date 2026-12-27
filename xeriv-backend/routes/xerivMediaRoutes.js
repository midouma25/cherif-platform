const express = require('express');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const { z } = require('zod');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const {
    protect,
    optionalProtect,
    superAdminOnly,
    protectOrAutomation
} = require('../middleware/authMiddleware');
const {
    isSafeUrl,
    isAllowedMediaHost,
    timingSafeEqualString,
    createZodValidator,
    writeAuditLog
} = require('../middleware/securityMiddleware');

const router = express.Router();

const MANIFEST_PATH = path.join(__dirname, '..', 'data', 'xeriv_media_manifest.json');
fs.mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true });

const ALLOWED_SLOTS = new Set([
    'landing_hero',
    'vault_hero',
    'forge_hero',
    'systems_hero',
    'auth_hero',
    'landing_systems'
]);

const ALLOWED_SLOTS_ARRAY = Array.from(ALLOWED_SLOTS);
const ASSET_ID_RE = /^asset_[a-zA-Z0-9_-]{4,64}$/;
const MAX_SSE_CLIENTS = 200;
const MAX_SSE_PER_IP = 5;
const SSE_HEARTBEAT_MS = 25_000;

const sseClients = new Map();
const sseCountByIp = new Map();
let manifestWriteQueue = Promise.resolve();

const publishSchema = z.object({
    targetSlot: z.enum(ALLOWED_SLOTS_ARRAY, { error: 'خانة الوسائط غير مسموح بها.' }),
    mediaType: z.enum(['video', 'image']).optional().default('video'),
    mediaUrl: z
        .string({ error: 'رابط الوسائط مطلوب.' })
        .trim()
        .max(1000)
        .refine((v) => isAllowedMediaHost(v), {
            error: 'رابط الوسائط يجب أن يكون رابط HTTPS من مضيف موثوق (مثل res.cloudinary.com).'
        }),
    posterUrl: z
        .string()
        .trim()
        .max(1000)
        .optional()
        .default('')
        .refine((v) => !v || isAllowedMediaHost(v), {
            error: 'رابط الصورة المصغرة غير آمن أو من مضيف غير مسموح به.'
        }),
    cloudinaryPublicId: z
        .string()
        .trim()
        .max(240)
        .regex(/^[a-zA-Z0-9/_-]*$/, { error: 'معرّف Cloudinary يحتوي محارف غير صالحة.' })
        .optional()
        .default(''),
    title: z.string().trim().max(200).optional().default(''),
    linkedCourseSlug: z.string().trim().max(160).optional().default(''),
    ctaText: z.string().trim().max(100).optional().default(''),
    ctaLink: z
        .string()
        .trim()
        .max(500)
        .optional()
        .default('')
        .refine((v) => isSafeUrl(v, { allowRelative: true, allowEmpty: true }), {
            error: 'رابط زر الدعوة (ctaLink) غير آمن.'
        })
});

const createCleanSlotsMap = (rawSlots) => {
    const clean = Object.create(null);
    if (!rawSlots || typeof rawSlots !== 'object') return clean;
    for (const slot of ALLOWED_SLOTS) {
        if (Object.prototype.hasOwnProperty.call(rawSlots, slot) && rawSlots[slot]) {
            clean[slot] = rawSlots[slot];
        }
    }
    return clean;
};

const readManifest = async () => {
    try {
        const raw = await fs.promises.readFile(MANIFEST_PATH, 'utf8');
        const parsed = JSON.parse(raw);
        return {
            activeSlots: createCleanSlotsMap(parsed?.activeSlots),
            history: Array.isArray(parsed?.history) ? parsed.history.slice(0, 50) : []
        };
    } catch (err) {
        if (err?.code !== 'ENOENT') {
            console.warn('⚠️ xeriv-media manifest read warning:', err.message);
        }
        return { activeSlots: Object.create(null), history: [] };
    }
};

const cleanupSseClient = (res) => {
    const entry = sseClients.get(res);
    if (!entry) return;
    clearInterval(entry.heartbeatTimer);
    sseClients.delete(res);

    const prev = sseCountByIp.get(entry.ip) || 0;
    if (prev <= 1) sseCountByIp.delete(entry.ip);
    else sseCountByIp.set(entry.ip, prev - 1);
};

const broadcastManifestUpdate = (activeSlots) => {
    const payload = `data: ${JSON.stringify({ type: 'MANIFEST_UPDATED', activeSlots })}\n\n`;
    for (const client of Array.from(sseClients.keys())) {
        try {
            if (client.writableEnded || client.destroyed) {
                cleanupSseClient(client);
                continue;
            }
            client.write(payload);
        } catch {
            cleanupSseClient(client);
        }
    }
};

const writeManifestAtomic = async (data) => {
    const safePayload = {
        activeSlots: createCleanSlotsMap(data.activeSlots),
        history: Array.isArray(data.history) ? data.history.slice(0, 50) : []
    };
    const serialized = JSON.stringify(safePayload, null, 2);
    const tmpPath = `${MANIFEST_PATH}.${process.pid}.${crypto.randomBytes(6).toString('hex')}.tmp`;

    try {
        await fs.promises.writeFile(tmpPath, serialized, 'utf8');
        await fs.promises.rename(tmpPath, MANIFEST_PATH);
    } catch (err) {
        await fs.promises.unlink(tmpPath).catch(() => {});
        throw err;
    }
    broadcastManifestUpdate(safePayload.activeSlots);
    return safePayload;
};

const runManifestTransaction = (mutator) => {
    const job = manifestWriteQueue.then(async () => {
        const current = await readManifest();
        const result = await mutator(current);
        if (result?.skipWrite) return result;
        const saved = await writeManifestAtomic(current);
        return { ...result, saved };
    });
    manifestWriteQueue = job.catch(() => {});
    return job;
};

const getAuditActor = async (req) => {
    if (req.isAutomation) {
        return { fullName: 'XERIV AutoFactory', role: 'automation' };
    }
    const u = await User.findById(req.user.id).select('fullName email role').lean();
    return u || { id: req.user.id, fullName: 'Admin', role: req.user.role };
};

const detectManifestPrivilege = (req, res, next) => {
    const rawKey = req.headers['x-api-key'];
    if (rawKey !== undefined) {
        const expected = process.env.AUTOMATION_API_KEY || '';
        const provided = typeof rawKey === 'string' ? rawKey.trim() : '';
        req.canViewHistory = expected.length >= 32 && timingSafeEqualString(provided, expected);
        return next();
    }
    return optionalProtect(req, res, () => {
        req.canViewHistory = Boolean(
            req.user && (req.user.role === 'admin' || req.user.role === 'superadmin')
        );
        return next();
    });
};

router.get('/manifest', detectManifestPrivilege, async (req, res) => {
    try {
        const manifest = await readManifest();
        const response = { success: true, activeSlots: manifest.activeSlots };
        if (req.canViewHistory) response.history = manifest.history.slice(0, 25);
        return res.json(response);
    } catch (err) {
        console.error('❌ xeriv-media manifest error:', err.message);
        return res.status(500).json({ success: false, error: 'تعذر جلب بيان الوسائط.' });
    }
});

router.get('/stream', (req, res) => {
    const clientIp = String(req.ip || 'unknown');
    const currentIpCount = sseCountByIp.get(clientIp) || 0;

    if (sseClients.size >= MAX_SSE_CLIENTS || currentIpCount >= MAX_SSE_PER_IP) {
        return res.status(429).json({
            success: false,
            error: 'تم تجاوز الحد الأقصى لاتصالات البث المباشر.'
        });
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    try { res.write(': connected\n\n'); } catch { return res.end(); }

    const heartbeatTimer = setInterval(() => {
        try {
            if (res.writableEnded || res.destroyed) { cleanupSseClient(res); return; }
            res.write(': keepalive\n\n');
        } catch {
            cleanupSseClient(res);
        }
    }, SSE_HEARTBEAT_MS);
    if (typeof heartbeatTimer.unref === 'function') heartbeatTimer.unref();

    sseClients.set(res, { ip: clientIp, heartbeatTimer });
    sseCountByIp.set(clientIp, currentIpCount + 1);

    req.on('close', () => cleanupSseClient(res));
    req.on('error', () => cleanupSseClient(res));
});

router.post(
    '/publish',
    protectOrAutomation,
    createZodValidator({ body: publishSchema }),
    async (req, res) => {
        try {
            const data = req.validatedBody;
            const assetRecord = {
                id: `asset_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
                targetSlot: data.targetSlot,
                mediaType: data.mediaType,
                mediaUrl: data.mediaUrl,
                posterUrl: data.posterUrl || (data.mediaType === 'image' ? data.mediaUrl : ''),
                cloudinaryPublicId: data.cloudinaryPublicId,
                title: data.title,
                linkedCourseSlug: data.linkedCourseSlug,
                ctaText: data.ctaText,
                ctaLink: data.ctaLink,
                publishedAt: new Date().toISOString()
            };

            await runManifestTransaction((manifest) => {
                manifest.activeSlots[data.targetSlot] = assetRecord;
                manifest.history.unshift(assetRecord);
                manifest.history = manifest.history.slice(0, 50);
                return { asset: assetRecord };
            });

            const actor = await getAuditActor(req);
            await writeAuditLog(AuditLog, {
                req,
                actor,
                action: `نشر وسائط ديناميكية (${data.targetSlot})`,
                target: assetRecord.id,
                status: 'success',
                metadata: { targetSlot: data.targetSlot, mediaType: data.mediaType }
            });

            return res.json({ success: true, asset: assetRecord });
        } catch (err) {
            console.error('❌ xeriv-media publish error:', err.message);
            return res.status(500).json({ success: false, error: 'فشل تحديث الوسائط في XERIV.' });
        }
    }
);

router.post('/rollback/:assetId', protect, superAdminOnly, async (req, res) => {
    try {
        const assetId = String(req.params.assetId || '').trim();
        if (!ASSET_ID_RE.test(assetId)) {
            return res.status(400).json({ success: false, error: 'معرّف النسخة غير صالح.' });
        }

        const txResult = await runManifestTransaction((manifest) => {
            const target = manifest.history.find((item) => item && item.id === assetId);
            if (!target) return { skipWrite: true, status: 404, error: 'النسخة غير موجودة.' };
            if (!ALLOWED_SLOTS.has(target.targetSlot)) {
                return { skipWrite: true, status: 400, error: 'خانة الوسائط في النسخة غير صالحة.' };
            }
            if (
                !isAllowedMediaHost(target.mediaUrl) ||
                !isSafeUrl(target.ctaLink || '', { allowRelative: true, allowEmpty: true })
            ) {
                return { skipWrite: true, status: 400, error: 'النسخة تحتوي على روابط غير آمنة.' };
            }

            const restored = { ...target, restoredAt: new Date().toISOString() };
            manifest.activeSlots[target.targetSlot] = restored;
            return { asset: restored };
        });

        if (txResult?.skipWrite) {
            return res.status(txResult.status || 400).json({
                success: false,
                error: txResult.error
            });
        }

        const actor = await getAuditActor(req);
        await writeAuditLog(AuditLog, {
            req,
            actor,
            action: `استعادة وسائط (${txResult.asset.targetSlot})`,
            target: assetId,
            status: 'success'
        });

        return res.json({ success: true, asset: txResult.asset });
    } catch (err) {
        console.error('❌ xeriv-media rollback error:', err.message);
        return res.status(500).json({ success: false, error: 'فشل استعادة نسخة الوسائط.' });
    }
});

module.exports = router;