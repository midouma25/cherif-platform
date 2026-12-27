const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');
const express = require('express');
const bcrypt = require('bcryptjs');

if (!process.env.AUTOMATION_API_KEY || process.env.AUTOMATION_API_KEY.length < 32) {
    process.env.AUTOMATION_API_KEY = 'test-only-automation-key-0123456789abcdef0123456789abcdef';
}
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

function makeChain(value) {
    const chain = {
        select: () => chain,
        populate: () => chain,
        sort: () => chain,
        skip: () => chain,
        limit: () => chain,
        lean: () => Promise.resolve(value),
        then: (resolve, reject) => Promise.resolve(value).then(resolve, reject),
        catch: (reject) => Promise.resolve(value).catch(reject)
    };
    return chain;
}

(async () => {
    console.log('\n=== XERIV Phase 5 Routes Deep Audit Verification ===\n');

    const routeFiles = [
        'routes/authRoutes.js',
        'routes/contentRoutes.js',
        'routes/adminRoutes.js',
        'routes/superAdminRoutes.js',
        'routes/xerivMediaRoutes.js',
        'routes/mediaRoutes.js',
        'routes/dashboardRoutes.js',
        'routes/accountRoutes.js'
    ];

    for (const rel of routeFiles) {
        await test(`node --check ${rel}`, () => {
            execFileSync(process.execPath, ['--check', path.join(root, rel)], { stdio: 'pipe' });
        });
    }

    // 1) Static checks across all 8 routes
    await test('خلو جميع ملفات routes/ الثمانية من روابط Markdown التالفة', () => {
        for (const rel of routeFiles) {
            const txt = fs.readFileSync(path.join(root, rel), 'utf8');
            assert(!txt.includes('[http://') && !txt.includes('[https://'), `${rel} يحتوي رابط Markdown مكسوراً`);
        }
    });

    await test('فحص إصلاحات الشطر 5 الساكنة في الملفات المعدّلة', () => {
        const authTxt = fs.readFileSync(path.join(root, 'routes/authRoutes.js'), 'utf8');
        assert(authTxt.includes('https://oauth2.googleapis.com/tokeninfo?access_token='));
        assert(authTxt.includes('https://www.googleapis.com/oauth2/v3/userinfo'));
        assert(authTxt.includes("match: { status: { $ne: 'draft' } }"));
        assert(!authTxt.includes("status: 'failed'") && !authTxt.includes("status: 'blocked'"));

        const contentTxt = fs.readFileSync(path.join(root, 'routes/contentRoutes.js'), 'utf8');
        assert(contentTxt.includes('status: data.status'));
        assert(contentTxt.includes('assertSafeUrlsDeep(enrichedSlides)'));

        const adminTxt = fs.readFileSync(path.join(root, 'routes/adminRoutes.js'), 'utf8');
        assert(adminTxt.includes("role: { $ne: 'superadmin' }"));
        assert(adminTxt.includes('{ exp: { $exists: false } }'));

        const superTxt = fs.readFileSync(path.join(root, 'routes/superAdminRoutes.js'), 'utf8');
        assert(superTxt.includes("contentType: { $ne: 'deck' }"));
        assert(superTxt.includes('{ exp: { $exists: false } }'));

        const mediaTxt = fs.readFileSync(path.join(root, 'routes/xerivMediaRoutes.js'), 'utf8');
        assert(mediaTxt.includes('fs.promises.unlink(tmpPath)'));
    });

    await test('تحميل جميع ملفات routes/ الثمانية دون تحذيرات فهارس مكررة أو express-rate-limit', () => {
        const loader = routeFiles.map((f) => `require('./${f}');`).join(' ') + " console.log('ALL_ROUTES_OK');";
        const res = spawnSync(process.execPath, ['-e', loader], {
            cwd: root,
            env: process.env,
            encoding: 'utf8'
        });
        assert.strictEqual(res.status, 0, res.stderr || res.stdout);
        assert(res.stdout.includes('ALL_ROUTES_OK'));
        assert(!res.stderr.includes('Duplicate schema index'), res.stderr);
        assert(!res.stderr.includes('WRN_ERL_DEPRECATED_DEFAULT_EXPORT'), res.stderr);
    });

    // 2) AuthRoutes behavioral tests
    const User = require(path.join(root, 'models/User'));
    const AuditLog = require(path.join(root, 'models/AuditLog'));
    const Article = require(path.join(root, 'models/Article'));
    const System = require(path.join(root, 'models/System'));
    const Deck = require(path.join(root, 'models/Deck'));

    const orig = {
        userFindOne: User.findOne,
        userFindById: User.findById,
        userFindOneAndUpdate: User.findOneAndUpdate,
        userFindByIdAndUpdate: User.findByIdAndUpdate,
        userExists: User.exists,
        auditCreate: AuditLog.create,
        systemCreate: System.create,
        systemFindById: System.findById,
        articleFindOne: Article.findOne,
        deckFindOne: Deck.findOne,
        deckFindByIdAndUpdate: Deck.findByIdAndUpdate,
        fetch: global.fetch
    };

    const capturedAudits = [];
    AuditLog.create = async (d) => { capturedAudits.push(d); return d; };

    const authPath = require.resolve(path.join(root, 'middleware/authMiddleware'));
    require(authPath);
    const origAuthEntry = require.cache[authPath];

    try {
        // Test real /auth/me unauth -> 401
        const appAuthReal = express();
        appAuthReal.use(express.json());
        appAuthReal.use('/api/auth', require(path.join(root, 'routes/authRoutes')));
        const sAuthReal = await new Promise((r) => { const s = appAuthReal.listen(0, '127.0.0.1', () => r(s)); });
        const bAuthReal = `http://127.0.0.1:${sAuthReal.address().port}`;
        try {
            await test('حماية GET /api/auth/me (401 دون توكن)', async () => {
                const res = await fetch(`${bAuthReal}/api/auth/me`);
                assert.strictEqual(res.status, 401);
            });

            const sampleHash = bcrypt.hashSync('CorrectPass#2026', 4);

            await test('POST /api/auth/login بكلمة خاطئة يرجع 401 ويسجل status=failure', async () => {
                capturedAudits.length = 0;
                User.findOne = () => makeChain({
                    _id: '507f1f77bcf86cd799439011',
                    email: 'u@xeriv.test',
                    fullName: 'User',
                    role: 'client',
                    isActive: true,
                    password: sampleHash,
                    lockUntil: null
                });
                User.findByIdAndUpdate = () => makeChain({ failedLoginAttempts: 1 });
                const res = await fetch(`${bAuthReal}/api/auth/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: 'u@xeriv.test', password: 'WrongPassword#1' })
                });
                assert.strictEqual(res.status, 401);
                assert.strictEqual(capturedAudits[0]?.status, 'failure');
            });

            await test('POST /api/auth/login لحساب معلّق بكلمة صحيحة يرجع 403 ويسجل status=denied', async () => {
                capturedAudits.length = 0;
                User.findOne = () => makeChain({
                    _id: '507f1f77bcf86cd799439011',
                    email: 'u@xeriv.test',
                    fullName: 'User',
                    role: 'client',
                    isActive: false,
                    password: sampleHash,
                    lockUntil: null
                });
                const res = await fetch(`${bAuthReal}/api/auth/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: 'u@xeriv.test', password: 'CorrectPass#2026' })
                });
                assert.strictEqual(res.status, 403);
                assert.strictEqual(capturedAudits[0]?.status, 'denied');
            });

            await test('POST /api/auth/google يطلب روابط Google HTTPS سليمة ويعيد 403 عند ربط admin', async () => {
                const prevCid = process.env.GOOGLE_CLIENT_ID;
                process.env.GOOGLE_CLIENT_ID = 'test-client-id.apps.googleusercontent.com';
                const calledUrls = [];
                global.fetch = async (url, opts) => {
                    const u = String(url);
                    if (u.startsWith('http://127.0.0.1:')) return orig.fetch(url, opts);
                    calledUrls.push(u);
                    if (u.startsWith('https://oauth2.googleapis.com/tokeninfo?access_token=')) {
                        return {
                            ok: true,
                            json: async () => ({
                                aud: process.env.GOOGLE_CLIENT_ID,
                                email: 'admin@xeriv.test',
                                email_verified: 'true',
                                sub: 'sub-admin-1'
                            })
                        };
                    }
                    if (u === 'https://www.googleapis.com/oauth2/v3/userinfo') {
                        return {
                            ok: true,
                            json: async () => ({
                                email: 'admin@xeriv.test',
                                email_verified: true,
                                sub: 'sub-admin-1',
                                name: 'Admin'
                            })
                        };
                    }
                    throw new Error(`Unexpected external URL: ${u}`);
                };
                User.findOne = () => makeChain({
                    _id: '507f1f77bcf86cd799439012',
                    email: 'admin@xeriv.test',
                    fullName: 'Admin',
                    role: 'admin',
                    isActive: true,
                    googleId: null
                });
                capturedAudits.length = 0;

                try {
                    const res = await fetch(`${bAuthReal}/api/auth/google`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ credential: 'opaque_access_token_value_1234567890' })
                    });
                    assert.strictEqual(res.status, 403);
                    assert.strictEqual(calledUrls.length, 2);
                    assert(calledUrls[0].startsWith('https://oauth2.googleapis.com/tokeninfo?access_token='));
                    assert.strictEqual(calledUrls[1], 'https://www.googleapis.com/oauth2/v3/userinfo');
                    assert.strictEqual(capturedAudits[0]?.status, 'denied');
                } finally {
                    process.env.GOOGLE_CLIENT_ID = prevCid;
                    global.fetch = orig.fetch;
                }
            });

            await test('POST /api/auth/google يحوّل خطأ التكرار 11000 إلى 409', async () => {
                const prevCid = process.env.GOOGLE_CLIENT_ID;
                process.env.GOOGLE_CLIENT_ID = 'test-client-id.apps.googleusercontent.com';
                global.fetch = async (url, opts) => {
                    const u = String(url);
                    if (u.startsWith('http://127.0.0.1:')) return orig.fetch(url, opts);
                    if (u.startsWith('https://oauth2.googleapis.com/tokeninfo?access_token=')) {
                        return { ok: true, json: async () => ({ aud: process.env.GOOGLE_CLIENT_ID, email: 'race@xeriv.test', email_verified: true, sub: 'sub-race' }) };
                    }
                    return { ok: true, json: async () => ({ email: 'race@xeriv.test', email_verified: true, sub: 'sub-race', name: 'Race' }) };
                };
                User.findOne = () => makeChain({
                    _id: '507f1f77bcf86cd799439013',
                    email: 'race@xeriv.test',
                    fullName: 'Race',
                    role: 'client',
                    isActive: true,
                    googleId: null
                });
                User.findOneAndUpdate = () => Promise.reject(Object.assign(new Error('dup'), { code: 11000 }));
                try {
                    const res = await fetch(`${bAuthReal}/api/auth/google`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ credential: 'opaque_access_token_value_race_12345' })
                    });
                    assert.strictEqual(res.status, 409);
                } finally {
                    process.env.GOOGLE_CLIENT_ID = prevCid;
                    global.fetch = orig.fetch;
                }
            });
        } finally {
            sAuthReal.closeAllConnections?.();
            await new Promise((r) => sAuthReal.close(r));
        }

        // 3) Stubbed admin/superadmin/content tests
        const enricherPath = require.resolve(path.join(root, 'services/deckEnricherService'));
        const origEnricher = require.cache[enricherPath];
        const adminPath = require.resolve(path.join(root, 'routes/adminRoutes'));
        const superPath = require.resolve(path.join(root, 'routes/superAdminRoutes'));
        const contentPath = require.resolve(path.join(root, 'routes/contentRoutes'));
        const origAdmin = require.cache[adminPath];
        const origSuper = require.cache[superPath];
        const origContent = require.cache[contentPath];

        let mockRole = 'superadmin';
        require.cache[authPath] = {
            id: authPath,
            filename: authPath,
            loaded: true,
            exports: {
                ...origAuthEntry.exports,
                protect: (req, _res, next) => { req.user = { id: '507f1f77bcf86cd799439001', role: mockRole }; next(); },
                optionalProtect: (req, _res, next) => { req.user = { id: '507f1f77bcf86cd799439001', role: mockRole }; next(); },
                adminOnly: (_req, _res, next) => next(),
                adminOrSuper: (_req, _res, next) => next(),
                superAdminOnly: (_req, _res, next) => next(),
                protectOrAutomation: (req, _res, next) => { req.user = { id: '507f1f77bcf86cd799439001', role: mockRole }; next(); }
            }
        };
        require.cache[enricherPath] = {
            id: enricherPath,
            filename: enricherPath,
            loaded: true,
            exports: {
                enrichDeckSlides: async () => ({
                    provider: 'mock-ai',
                    enrichedSlides: [{ title: 'S1', deepDive: { deepExplanation: 'Explanation long enough', linkUrl: 'javascript:alert(1)' } }]
                })
            }
        };
        delete require.cache[adminPath];
        delete require.cache[superPath];
        delete require.cache[contentPath];

        const appStaff = express();
        appStaff.use(express.json({ limit: '1mb' }));
        appStaff.use('/api/admin', require(adminPath));
        appStaff.use('/api/superadmin', require(superPath));
        appStaff.use('/api/content', require(contentPath));

        const sStaff = await new Promise((r) => { const s = appStaff.listen(0, '127.0.0.1', () => r(s)); });
        const bStaff = `http://127.0.0.1:${sStaff.address().port}`;
        try {
            await test('POST /api/content/systems يحفظ status=draft فعلياً', async () => {
                let capturedPayload = null;
                User.findById = () => makeChain({ fullName: 'Eng', email: 'e@x.test', role: 'admin' });
                System.create = async (p) => { capturedPayload = p; return { _id: 'sys1', ...p }; };
                const res = await fetch(`${bStaff}/api/content/systems`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        title: 'Draft ERP',
                        category: 'ERP',
                        desc: 'System description here',
                        results: 'Fast setup',
                        status: 'draft'
                    })
                });
                assert.strictEqual(res.status, 201);
                assert.strictEqual(capturedPayload.status, 'draft');
            });

            await test('PUT /api/content/systems/:id يحدّث status=draft فعلياً', async () => {
                let savedStatus = null;
                User.findById = () => makeChain({ fullName: 'Eng', email: 'e@x.test', role: 'superadmin' });
                System.findById = () => makeChain({
                    _id: '507f1f77bcf86cd799439044',
                    author: '507f1f77bcf86cd799439001',
                    title: 'ERP',
                    status: 'published',
                    save: async function () { savedStatus = this.status; return this; }
                });
                const res = await fetch(`${bStaff}/api/content/systems/507f1f77bcf86cd799439044`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status: 'draft' })
                });
                assert.strictEqual(res.status, 200);
                assert.strictEqual(savedStatus, 'draft');
            });

            await test('POST /api/content/decks/:id/enrich يرفض رابط javascript: من مخرجات AI بـ 400', async () => {
                Deck.findOne = () => makeChain({
                    _id: '507f1f77bcf86cd799439055',
                    title: 'Deck Test',
                    author: '507f1f77bcf86cd799439001',
                    slides: [{ title: 'S1', text: 'raw' }]
                });
                User.findById = () => makeChain({ fullName: 'Eng', email: 'e@x.test', role: 'superadmin' });
                const res = await fetch(`${bStaff}/api/content/decks/507f1f77bcf86cd799439055/enrich`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({})
                });
                assert.strictEqual(res.status, 400);
            });

            await test('POST /api/admin/users/:id/licenses يدعم مستنداً قديماً بلا حقل exp', async () => {
                let seenFilter = null;
                User.findById = () => makeChain({ _id: '507f1f77bcf86cd799439066', isActive: true });
                User.findOneAndUpdate = (filter) => {
                    seenFilter = filter;
                    return makeChain({ _id: '507f1f77bcf86cd799439066', email: 'old@xeriv.test' });
                };
                const res = await fetch(`${bStaff}/api/admin/users/507f1f77bcf86cd799439066/licenses`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ systemName: 'Legacy ERP' })
                });
                assert.strictEqual(res.status, 200);
                assert(Array.isArray(seenFilter.$or), 'الفلتر يجب أن يستخدم $or لدعم exp المفقود');
            });

            await test('PATCH /api/admin/users/:id/role يصد ترقية متزامنة إلى superadmin بـ 403', async () => {
                let seenFilter = null;
                User.findById = () => makeChain({ role: 'client', email: 'c@xeriv.test' });
                User.findOneAndUpdate = (filter) => { seenFilter = filter; return makeChain(null); };
                User.exists = () => Promise.resolve({ _id: '507f1f77bcf86cd799439066' });
                const res = await fetch(`${bStaff}/api/admin/users/507f1f77bcf86cd799439066/role`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ role: 'admin' })
                });
                assert.strictEqual(res.status, 403);
                assert.deepStrictEqual(seenFilter.role, { $ne: 'superadmin' });
            });

            await test('PATCH /api/superadmin/articles/:id/feature يعزل contentType=deck', async () => {
                let seenFilter = null;
                Article.findOne = (filter) => { seenFilter = filter; return makeChain(null); };
                const res = await fetch(`${bStaff}/api/superadmin/articles/507f1f77bcf86cd799439077/feature`, {
                    method: 'PATCH'
                });
                assert.strictEqual(res.status, 404);
                assert.deepStrictEqual(seenFilter.contentType, { $ne: 'deck' });
            });

            await test('PATCH /api/superadmin/users/:id/manage يعيد 404 إذا حُذف المستخدم بالتزامن', async () => {
                User.findById = () => makeChain({ _id: '507f1f77bcf86cd799439088', email: 'd@x.test', role: 'client' });
                User.findByIdAndUpdate = () => makeChain(null);
                const res = await fetch(`${bStaff}/api/superadmin/users/507f1f77bcf86cd799439088/manage`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ exp: 500 })
                });
                assert.strictEqual(res.status, 404);
            });

            await test('PATCH /api/superadmin/users/:id/status يصد التعديل المتزامن بـ 409', async () => {
                User.findById = () => makeChain({ _id: '507f1f77bcf86cd799439088', email: 'd@x.test', role: 'client', isActive: true });
                User.findOneAndUpdate = () => makeChain(null);
                User.exists = () => Promise.resolve({ _id: '507f1f77bcf86cd799439088' });
                const res = await fetch(`${bStaff}/api/superadmin/users/507f1f77bcf86cd799439088/status`, {
                    method: 'PATCH'
                });
                assert.strictEqual(res.status, 409);
            });
        } finally {
            sStaff.closeAllConnections?.();
            await new Promise((r) => sStaff.close(r));
            require.cache[authPath] = origAuthEntry;
            if (origEnricher) require.cache[enricherPath] = origEnricher; else delete require.cache[enricherPath];
            if (origAdmin) require.cache[adminPath] = origAdmin; else delete require.cache[adminPath];
            if (origSuper) require.cache[superPath] = origSuper; else delete require.cache[superPath];
            if (origContent) require.cache[contentPath] = origContent; else delete require.cache[contentPath];
        }
    } finally {
        User.findOne = orig.userFindOne;
        User.findById = orig.userFindById;
        User.findOneAndUpdate = orig.userFindOneAndUpdate;
        User.findByIdAndUpdate = orig.userFindByIdAndUpdate;
        User.exists = orig.userExists;
        AuditLog.create = orig.auditCreate;
        System.create = orig.systemCreate;
        System.findById = orig.systemFindById;
        Article.findOne = orig.articleFindOne;
        Deck.findOne = orig.deckFindOne;
        Deck.findByIdAndUpdate = orig.deckFindByIdAndUpdate;
        global.fetch = orig.fetch;
    }

    console.log(`\n=== النتيجة النهائية: ${passed} ناجح | ${failed} فاشل ===\n`);
    process.exit(failed > 0 ? 1 : 0);
})();