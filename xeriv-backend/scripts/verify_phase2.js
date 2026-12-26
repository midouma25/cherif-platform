const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');
const express = require('express');
const { z } = require('zod');

const testApiKey =
    process.env.AUTOMATION_API_KEY && process.env.AUTOMATION_API_KEY.length >= 32
        ? process.env.AUTOMATION_API_KEY
        : 'test-only-automation-key-0123456789abcdef0123456789abcdef';
process.env.AUTOMATION_API_KEY = testApiKey;

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    process.env.JWT_SECRET = 'test-only-jwt-secret-0123456789abcdef0123456789abcdef';
}

const root = process.cwd();
let passed = 0;
let failed = 0;

async function test(name, fn) {
    try {
        await fn();
        passed += 1;
        console.log(`✅ PASS: ${name}`);
    } catch (err) {
        failed += 1;
        console.error(`❌ FAIL: ${name}\n   → ${err.message}`);
    }
}

(async () => {
    console.log('\n=== XERIV Phase 1 Fixes + Phase 2 Verification ===\n');

    // 1) Syntax check
    const checkFiles = [
        'middleware/securityMiddleware.js',
        'middleware/authMiddleware.js',
        'services/deckEnricherService.js',
        'routes/contentRoutes.js',
        'routes/adminRoutes.js',
        'routes/superAdminRoutes.js',
        'routes/mediaRoutes.js',
        'routes/xerivMediaRoutes.js'
    ];
    for (const rel of checkFiles) {
        await test(`node --check ${rel}`, () => {
            execFileSync(process.execPath, ['--check', path.join(root, rel)], { stdio: 'pipe' });
        });
    }

    // 2) Static security checks
    await test('deckEnricherService.js خالٍ من روابط [https://', () => {
        const txt = fs.readFileSync(path.join(root, 'services/deckEnricherService.js'), 'utf8');
        assert(!txt.includes('[https://') && !txt.includes('[http://'), 'لا يزال هناك رابط Markdown مكسور');
    });

    await test('ملفات الشطر 2 خالية من strict:false و Math.random و localhost:5173 و req.get(host)', () => {
        const routeFiles = [
            'routes/contentRoutes.js',
            'routes/adminRoutes.js',
            'routes/superAdminRoutes.js',
            'routes/mediaRoutes.js',
            'routes/xerivMediaRoutes.js'
        ];
        for (const rel of routeFiles) {
            const txt = fs.readFileSync(path.join(root, rel), 'utf8');
            assert(!/strict\s*:\s*false/.test(txt), `${rel} يحتوي strict: false`);
            assert(!txt.includes('Math.random('), `${rel} يحتوي Math.random()`);
            assert(!txt.includes('localhost:5173'), `${rel} يحتوي localhost:5173`);
            assert(!/req\.get\(\s*['"]host['"]\s*\)/.test(txt), `${rel} يحتوي req.get('host')`);
        }
    });

    // 3) No express-rate-limit deprecation warning
    await test('تحميل الوحدات دون تحذير WRN_ERL_DEPRECATED_DEFAULT_EXPORT', () => {
        const loader = [
            "require('./middleware/securityMiddleware');",
            "require('./middleware/authMiddleware');",
            "require('./services/deckEnricherService');",
            "require('./routes/contentRoutes');",
            "require('./routes/adminRoutes');",
            "require('./routes/superAdminRoutes');",
            "require('./routes/mediaRoutes');",
            "require('./routes/xerivMediaRoutes');",
            "console.log('ALL_MODULES_OK');"
        ].join(' ');
        const res = spawnSync(process.execPath, ['-e', loader], {
            cwd: root,
            env: process.env,
            encoding: 'utf8'
        });
        assert.strictEqual(res.status, 0, res.stderr || res.stdout);
        assert(res.stdout.includes('ALL_MODULES_OK'), 'لم يكتمل تحميل الوحدات');
        assert(
            !res.stderr.includes('WRN_ERL_DEPRECATED_DEFAULT_EXPORT'),
            'لا يزال تحذير express-rate-limit يظهر'
        );
    });

    // 4) Required exports check
    const security = require(path.join(root, 'middleware/securityMiddleware'));
    const auth = require(path.join(root, 'middleware/authMiddleware'));
    const AuditLog = require(path.join(root, 'models/AuditLog'));

    await test('توافر جميع دوال التصدير المطلوبة في securityMiddleware و authMiddleware', () => {
        for (const fn of [
            'aiEnrichLimiter',
            'sensitiveLimiter',
            'uploadLimiter',
            'isSafeUrl',
            'isAllowedMediaHost',
            'timingSafeEqualString',
            'generateLicenseKey',
            'validateStrongPassword',
            'createZodValidator',
            'writeAuditLog'
        ]) {
            assert.strictEqual(typeof security[fn], 'function', `ناقص في securityMiddleware: ${fn}`);
        }
        for (const fn of [
            'protect',
            'optionalProtect',
            'adminOnly',
            'adminOrSuper',
            'superAdminOnly',
            'protectOrAutomation'
        ]) {
            assert.strictEqual(typeof auth[fn], 'function', `ناقص في authMiddleware: ${fn}`);
        }
    });

    // 5) Real writeAuditLog + Mongoose AuditLog enum validation
    await test('تطبيع status داخل writeAuditLog ومطابقته لمخطط AuditLog.js', async () => {
        const captured = [];
        const mockAuditModel = {
            create: async (doc) => {
                captured.push(doc);
                return doc;
            }
        };
        const cases = [
            ['success', 'success'],
            ['failure', 'failure'],
            ['denied', 'denied'],
            ['failed', 'failure'],
            ['error', 'failure'],
            ['blocked', 'denied'],
            ['forbidden', 'denied'],
            ['unauthorized', 'denied']
        ];
        const mockReq = { ip: '127.0.0.1', headers: { 'user-agent': 'verify-script' } };
        for (const [input] of cases) {
            await security.writeAuditLog(mockAuditModel, {
                req: mockReq,
                actor: { fullName: 'Verifier', role: 'admin', email: 'v@xeriv.test' },
                action: `test_${input}`,
                target: 'unit_test',
                status: input
            });
        }
        assert.strictEqual(captured.length, cases.length, `توقع ${cases.length} سجلات وتم حفظ ${captured.length}`);
        for (let i = 0; i < cases.length; i += 1) {
            const [input, expected] = cases[i];
            assert.strictEqual(captured[i].status, expected, `${input} يجب أن تتحول إلى ${expected} لكنها ${captured[i].status}`);
            const validationError = new AuditLog(captured[i]).validateSync();
            assert.strictEqual(validationError, undefined, `خطأ تحقق Mongoose: ${validationError?.message}`);
        }
    });

    // 6) Express 5 read-only req.query compatibility
    await test('توافق createZodValidator مع req.query للقراءة فقط (Express 5)', async () => {
        const mw = security.createZodValidator({
            query: z.object({ contentType: z.enum(['article', 'crash_course', 'deck']) }),
            body: z.object({ title: z.string().trim().min(2) })
        });
        const req = { body: { title: '  OK  ' } };
        Object.defineProperty(req, 'query', { get: () => ({ contentType: 'article' }) });
        await new Promise((resolve, reject) => {
            const res = {
                status: () => res,
                json: (body) => reject(new Error(`Validation rejected unexpectedly: ${JSON.stringify(body)}`))
            };
            mw(req, res, resolve);
        });
        assert.strictEqual(req.validatedQuery.contentType, 'article');
        assert.strictEqual(req.validatedBody.title, 'OK');
    });

    // 7) Live HTTP route security checks (in-memory Express app, no DB writes)
    const app = express();
    app.use(express.json({ limit: '1mb' }));
    app.use('/api/content', require(path.join(root, 'routes/contentRoutes')));
    app.use('/api/admin', require(path.join(root, 'routes/adminRoutes')));
    app.use('/api/superadmin', require(path.join(root, 'routes/superAdminRoutes')));
    app.use('/api/media', require(path.join(root, 'routes/mediaRoutes')));
    app.use('/api/xeriv-media', require(path.join(root, 'routes/xerivMediaRoutes')));

    const server = await new Promise((resolve) => {
        const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });
    const base = `http://127.0.0.1:${server.address().port}`;

    try {
        const expectStatus = async (label, url, options, expected) => {
            await test(label, async () => {
                const res = await fetch(`${base}${url}`, options);
                assert.strictEqual(res.status, expected, `توقع HTTP ${expected} ولكن عاد ${res.status}`);
            });
        };

        await expectStatus('حماية GET /articles/authors (401 دون مصادقة)', '/api/content/articles/authors', {}, 401);
        await expectStatus('حماية POST /articles (401 دون مصادقة)', '/api/content/articles', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}'
        }, 401);
        await expectStatus('حماية POST /decks (401 دون مصادقة)', '/api/content/decks', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}'
        }, 401);
        await expectStatus('حماية POST /decks/:id/enrich (401 دون مصادقة)', '/api/content/decks/507f1f77bcf86cd799439011/enrich', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}'
        }, 401);
        await expectStatus('حماية GET /admin/stats (401 دون مصادقة)', '/api/admin/stats', {}, 401);
        await expectStatus('حماية PATCH /admin/users/:id/role (401 دون مصادقة)', '/api/admin/users/507f1f77bcf86cd799439011/role', {
            method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'admin' })
        }, 401);
        await expectStatus('حماية GET /superadmin/overview (401 دون مصادقة)', '/api/superadmin/overview', {}, 401);
        await expectStatus('حماية POST /media/upload (401 دون مصادقة)', '/api/media/upload', { method: 'POST' }, 401);
        await expectStatus('حماية POST /xeriv-media/publish (401 دون مصادقة)', '/api/xeriv-media/publish', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}'
        }, 401);
        await expectStatus('حماية POST /xeriv-media/rollback/:id (401 دون مصادقة)', '/api/xeriv-media/rollback/asset_12345', {
            method: 'POST'
        }, 401);

        await test('إخفاء history في GET /xeriv-media/manifest للزوار وإظهاره للأتمتة', async () => {
            const pubRes = await fetch(`${base}/api/xeriv-media/manifest`);
            assert.strictEqual(pubRes.status, 200);
            const pubBody = await pubRes.json();
            assert(pubBody.activeSlots && typeof pubBody.activeSlots === 'object');
            assert.strictEqual(pubBody.history, undefined, 'لا يجب تسريب history للعامة');

            const authRes = await fetch(`${base}/api/xeriv-media/manifest`, {
                headers: { 'x-api-key': testApiKey }
            });
            assert.strictEqual(authRes.status, 200);
            const authBody = await authRes.json();
            assert(Array.isArray(authBody.history), 'يجب أن يظهر history عند المصادقة');
        });

        await expectStatus('رفض targetSlot=__proto__ في /xeriv-media/publish (400)', '/api/xeriv-media/publish', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-api-key': testApiKey },
            body: JSON.stringify({
                targetSlot: '__proto__',
                mediaType: 'video',
                mediaUrl: 'https://res.cloudinary.com/demo/video/upload/test.mp4'
            })
        }, 400);

        await expectStatus('رفض مضيف وسائط غير موثوق في /xeriv-media/publish (400)', '/api/xeriv-media/publish', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-api-key': testApiKey },
            body: JSON.stringify({
                targetSlot: 'landing_hero',
                mediaType: 'video',
                mediaUrl: 'https://evil.example.com/payload.mp4'
            })
        }, 400);

        await expectStatus('رفض رابط ctaLink بـ javascript: في /xeriv-media/publish (400)', '/api/xeriv-media/publish', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-api-key': testApiKey },
            body: JSON.stringify({
                targetSlot: 'landing_hero',
                mediaType: 'video',
                mediaUrl: 'https://res.cloudinary.com/demo/video/upload/test.mp4',
                ctaLink: 'javascript:alert(1)'
            })
        }, 400);

        await expectStatus('رفض coverImage بـ javascript: في POST /content/articles (400)', '/api/content/articles', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-api-key': testApiKey },
            body: JSON.stringify({
                articleTitle: 'Security Test',
                coverImage: 'javascript:alert(1)'
            })
        }, 400);

        await test('رفض رفع ملف SVG في POST /media/upload (400)', async () => {
            const fd = new FormData();
            fd.append(
                'files',
                new Blob(['<svg xmlns="http://www.w3.org/2000/svg"></svg>'], { type: 'image/svg+xml' }),
                'evil.svg'
            );
            const res = await fetch(`${base}/api/media/upload`, {
                method: 'POST',
                headers: { 'x-api-key': testApiKey },
                body: fd
            });
            assert.strictEqual(res.status, 400, `توقع HTTP 400 ولكن عاد ${res.status}`);
        });
    } finally {
        server.close();
    }

    console.log(`\n=== النتيجة النهائية: ${passed} ناجح | ${failed} فاشل ===\n`);
    process.exit(failed > 0 ? 1 : 0);
})();