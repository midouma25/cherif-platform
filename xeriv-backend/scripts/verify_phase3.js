const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');
const express = require('express');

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
        limit: () => chain,
        lean: () => Promise.resolve(value),
        then: (resolve, reject) => Promise.resolve(value).then(resolve, reject),
        catch: (reject) => Promise.resolve(value).catch(reject)
    };
    return chain;
}

(async () => {
    console.log('\n=== XERIV Phase 3 Verification ===\n');

    // 1) Syntax check
    for (const rel of [
        'models/Article.js',
        'models/Deck.js',
        'models/System.js',
        'routes/dashboardRoutes.js'
    ]) {
        await test(`node --check ${rel}`, () => {
            execFileSync(process.execPath, ['--check', path.join(root, rel)], { stdio: 'pipe' });
        });
    }

    // 2) Static checks
    await test('فحص المخططات والمسارات الساكن (strict:true / حذف الحقول الحساسة / عدم تكرار الفهرس)', () => {
        const articleSrc = fs.readFileSync(path.join(root, 'models/Article.js'), 'utf8');
        const deckSrc = fs.readFileSync(path.join(root, 'models/Deck.js'), 'utf8');
        const systemSrc = fs.readFileSync(path.join(root, 'models/System.js'), 'utf8');
        const dashSrc = fs.readFileSync(path.join(root, 'routes/dashboardRoutes.js'), 'utf8');

        assert(articleSrc.includes('publishedAt'), 'Article.js يفتقد publishedAt');
        assert(articleSrc.includes('strict: true'), 'Article.js يجب أن يصرّح strict: true');

        assert(!/strict\s*:\s*false/.test(deckSrc), 'Deck.js لا يزال يحتوي strict: false');
        assert(deckSrc.includes('strict: true'), 'Deck.js يفتقد strict: true');
        for (const f of ['isFeatured', 'contentType', 'studioType', 'campaignDraft', 'views', 'authorId', 'assignedBy']) {
            assert(deckSrc.includes(f), `Deck.js يفتقد الحقل ${f}`);
        }
        assert(!/unique:\s*true,\s*index:\s*true/.test(deckSrc), 'Deck.js يحتوي فهرساً مكرراً على slug');

        assert(systemSrc.includes('status'), 'System.js يفتقد status');
        assert(systemSrc.includes('strict: true'), 'System.js يفتقد strict: true');
        assert(systemSrc.includes('timestamps: true'), 'System.js يفتقد timestamps: true');

        for (const f of ['delete userSafe.googleId', 'delete userSafe.tokenVersion', 'delete userSafe.failedLoginAttempts', 'delete userSafe.lockUntil', 'delete userSafe.__v']) {
            assert(dashSrc.includes(f), `dashboardRoutes.js يفتقد ${f}`);
        }
        assert(dashSrc.includes("router.use('/account', require('./accountRoutes'))"), 'dashboardRoutes.js فقد ربط accountRoutes');
        assert(dashSrc.includes('createZodValidator'), 'dashboardRoutes.js يفتقد createZodValidator');
        assert(dashSrc.includes('isSafeUrl'), 'dashboardRoutes.js يفتقد isSafeUrl');
    });

    // 3) Clean module load (no ERL or duplicate index warnings)
    await test('تحميل ملفات الشطر 3 دون تحذيرات فهرس مكرر أو express-rate-limit', () => {
        const loader = [
            "require('./models/Article');",
            "require('./models/Deck');",
            "require('./models/System');",
            "require('./routes/dashboardRoutes');",
            "console.log('PHASE3_MODULES_OK');"
        ].join(' ');
        const res = spawnSync(process.execPath, ['-e', loader], {
            cwd: root,
            env: process.env,
            encoding: 'utf8'
        });
        assert.strictEqual(res.status, 0, res.stderr || res.stdout);
        assert(res.stdout.includes('PHASE3_MODULES_OK'));
        assert(!res.stderr.includes('Duplicate schema index'), res.stderr);
        assert(!res.stderr.includes('WRN_ERL_DEPRECATED_DEFAULT_EXPORT'), res.stderr);
    });

    const Article = require(path.join(root, 'models/Article'));
    const Deck = require(path.join(root, 'models/Deck'));
    const System = require(path.join(root, 'models/System'));
    const User = require(path.join(root, 'models/User'));

    // 4) Mongoose schema validation (async validate(), zero deprecation warnings)
    await test('Article: قبول publishedAt ورفض javascript: وحماية المستندات القديمة عند تعديل isFeatured', async () => {
        const valid = new Article({
            articleTitle: 'Test Article',
            publishedAt: new Date(),
            coverImage: 'https://res.cloudinary.com/demo/image/upload/a.webp'
        });
        await valid.validate();

        let badFailed = false;
        try {
            await new Article({ articleTitle: 'Bad', coverImage: 'javascript:alert(1)' }).validate();
        } catch {
            badFailed = true;
        }
        assert(badFailed, 'يجب رفض coverImage بـ javascript:');

        const prevEnv = process.env.NODE_ENV;
        process.env.NODE_ENV = 'production';
        try {
            const legacy = new Article();
            legacy.init({
                _id: '507f1f77bcf86cd799439011',
                articleTitle: 'Legacy Doc',
                coverImage: 'http://localhost:5000/old.png',
                isFeatured: false
            });
            legacy.isFeatured = true;
            await legacy.validate();
        } finally {
            process.env.NODE_ENV = prevEnv;
        }
    });

    await test('Deck: إسقاط الحقول الغريبة مع strict:true وقبول الحقول الجديدة ورفض روابط data:', async () => {
        const d = new Deck({
            title: 'Test Deck',
            slug: 'test-deck-phase3',
            isFeatured: true,
            contentType: 'deck',
            studioType: 'visual_deck',
            campaignDraft: { headline: 'x' },
            views: 12,
            authorId: 'autofactory',
            assignedBy: 'XERIV AutoFactory',
            evilField: 'should-be-dropped'
        });
        await d.validate();
        assert.strictEqual(d.get('evilField'), undefined, 'strict:true لم يُسقط الحقل الغريب');
        assert.strictEqual(d.isFeatured, true);
        assert.strictEqual(d.views, 12);

        let badImg = false;
        try {
            await new Deck({
                title: 'Bad Img Deck',
                slug: 'bad-img-deck',
                images: ['data:text/html,<script>alert(1)</script>']
            }).validate();
        } catch {
            badImg = true;
        }
        assert(badImg, 'يجب رفض رابط data: داخل images');
    });

    await test('System: دعم status ورفض القيم غير الصالحة وإسقاط الحقول الغريبة', async () => {
        const s = new System({
            title: 'ERP Core',
            category: 'ERP',
            desc: 'System description text',
            results: '+40% efficiency',
            iconType: 'erp',
            status: 'draft',
            author: '507f1f77bcf86cd799439011',
            authorName: 'Engineer',
            extraProp: 123
        });
        await s.validate();
        assert.strictEqual(s.status, 'draft');
        assert.strictEqual(s.get('extraProp'), undefined);

        let badStatus = false;
        try {
            await new System({
                title: 'ERP Bad',
                category: 'ERP',
                desc: 'System description',
                results: 'OK',
                status: 'archived',
                author: '507f1f77bcf86cd799439011',
                authorName: 'Engineer'
            }).validate();
        } catch {
            badStatus = true;
        }
        assert(badStatus, 'يجب رفض status غير مدعوم في System');
    });

    // 5) Unauthenticated HTTP 401 checks with REAL authMiddleware
    const appUnauth = express();
    appUnauth.use(express.json({ limit: '1mb' }));
    appUnauth.use('/api/dashboard', require(path.join(root, 'routes/dashboardRoutes')));

    const srv1 = await new Promise((resolve) => {
        const s = appUnauth.listen(0, '127.0.0.1', () => resolve(s));
    });
    const base1 = `http://127.0.0.1:${srv1.address().port}`;
    try {
        const endpoints = [
            ['GET', '/api/dashboard/overview'],
            ['GET', '/api/dashboard/licenses'],
            ['GET', '/api/dashboard/saved-articles'],
            ['POST', '/api/dashboard/saved-articles/507f1f77bcf86cd799439011/toggle'],
            ['GET', '/api/dashboard/reading'],
            ['POST', '/api/dashboard/read-articles/sync'],
            ['POST', '/api/dashboard/read-articles/507f1f77bcf86cd799439011/toggle'],
            ['GET', '/api/dashboard/academy'],
            ['POST', '/api/dashboard/progress/sync'],
            ['POST', '/api/dashboard/progress/507f1f77bcf86cd799439011']
        ];
        for (const [method, url] of endpoints) {
            await test(`حماية ${method} ${url} (401 دون توكن)`, async () => {
                const res = await fetch(`${base1}${url}`, {
                    method,
                    headers: method === 'POST' ? { 'Content-Type': 'application/json' } : {},
                    body: method === 'POST' ? '{}' : undefined
                });
                assert.strictEqual(res.status, 401, `توقع 401 وعاد ${res.status}`);
            });
        }
    } finally {
        srv1.close();
    }

    // 6) Authenticated behavior checks with stubbed protect + in-memory DB mocks
    const mockUserId = '507f1f77bcf86cd799439011';
    const authPath = require.resolve(path.join(root, 'middleware/authMiddleware'));
    const dashPath = require.resolve(path.join(root, 'routes/dashboardRoutes'));
    const origAuthEntry = require.cache[authPath];
    const origDashEntry = require.cache[dashPath];

    const origUserFindById = User.findById;
    const origSystemFind = System.find;
    const origArticleAggregate = Article.aggregate;
    const origArticleFind = Article.find;
    const origArticleFindOne = Article.findOne;
    const origDeckFind = Deck.find;
    const origDeckFindOne = Deck.findOne;

    const mockUserRaw = {
        _id: mockUserId,
        fullName: 'Test Client',
        email: 'client@xeriv.test',
        role: 'client',
        isActive: true,
        password: '$2a$12$hashedpasswordvalue',
        googleId: 'google-secret-sub-12345',
        tokenVersion: 4,
        failedLoginAttempts: 2,
        lockUntil: new Date(),
        __v: 3,
        licenses: [{ _id: 'lic1', systemName: 'Draft Sys', licenseKey: 'XRV-AAAA', status: 'active' }],
        savedArticles: [],
        readArticles: [],
        courseProgress: []
    };
    const mockUserDoc = { ...mockUserRaw, toObject: () => ({ ...mockUserRaw }) };

    User.findById = () => makeChain(mockUserDoc);
    System.find = () =>
        makeChain([
            { _id: 's1', title: 'Published Sys', status: 'published', category: 'ERP', desc: 'Pub', results: 'OK', tech: [] },
            { _id: 's2', title: 'Draft Sys', status: 'draft', category: 'Secret', desc: 'Hidden', results: 'N/A', tech: [] }
        ]);
    Article.aggregate = () => Promise.resolve([]);
    Article.find = () =>
        makeChain([
            { _id: '507f1f77bcf86cd799439022', articleTitle: 'Course X', studioType: 'business_saas', coverImage: 'javascript:alert(1)', status: 'published' }
        ]);
    Article.findOne = () => makeChain(null);
    Deck.find = () => makeChain([]);
    Deck.findOne = () => makeChain(null);

    require.cache[authPath] = {
        id: authPath,
        filename: authPath,
        loaded: true,
        exports: {
            ...origAuthEntry.exports,
            protect: (req, _res, next) => {
                req.user = { id: mockUserId, role: 'client' };
                next();
            }
        }
    };
    delete require.cache[dashPath];

    const appAuth = express();
    appAuth.use(express.json({ limit: '1mb' }));
    appAuth.use('/api/dashboard', require(dashPath));

    const srv2 = await new Promise((resolve) => {
        const s = appAuth.listen(0, '127.0.0.1', () => resolve(s));
    });
    const base2 = `http://127.0.0.1:${srv2.address().port}`;

    try {
        await test('GET /overview يحذف الحقول الحساسة ويُخفي أنظمة draft ويعقّم coverImage', async () => {
            const res = await fetch(`${base2}/api/dashboard/overview`);
            assert.strictEqual(res.status, 200);
            const body = await res.json();
            assert.strictEqual(body.user.hasPassword, true);
            assert.strictEqual(body.user.hasGoogle, true);
            for (const secret of ['password', 'googleId', 'tokenVersion', 'failedLoginAttempts', 'lockUntil', '__v']) {
                assert.strictEqual(body.user[secret], undefined, `تم تسريب الحقل الحساس: ${secret}`);
            }
            assert.strictEqual(body.stats.availableSystemsCount, 1, 'نظام draft تسرّب للإحصائيات');
            assert.strictEqual(body.systems.length, 1, 'نظام draft تسرّب لقائمة الأنظمة');
            assert.strictEqual(body.licenses[0].matchedSystem.title, 'Draft Sys', 'يجب الإبقاء على تفاصيل النظام للترخيص المملوك');
            assert.strictEqual(body.recentCourses[0].coverImage, '', 'لم يُعقَّم coverImage بـ javascript:');
        });

        await test('GET /licenses يرفض status غير صالح بـ 400 (Zod)', async () => {
            const res = await fetch(`${base2}/api/dashboard/licenses?status=hacked`);
            assert.strictEqual(res.status, 400);
        });

        await test('POST /saved-articles/notanobjecti/toggle يرفض 12 حرفاً بـ 400 (لا 500)', async () => {
            const res = await fetch(`${base2}/api/dashboard/saved-articles/notanobjecti/toggle`, { method: 'POST' });
            assert.strictEqual(res.status, 400);
        });

        await test('POST /read-articles/notanobjecti/toggle يرفض 12 حرفاً بـ 400 (لا 500)', async () => {
            const res = await fetch(`${base2}/api/dashboard/read-articles/notanobjecti/toggle`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ read: true })
            });
            assert.strictEqual(res.status, 400);
        });

        await test('POST /read-articles/sync يرفض articleIds غير المصفوفة بـ 400', async () => {
            const res = await fetch(`${base2}/api/dashboard/read-articles/sync`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ articleIds: 'not-an-array' })
            });
            assert.strictEqual(res.status, 400);
        });

        await test('POST /progress/sync يرفض items غير الصالحة بـ 400', async () => {
            const res = await fetch(`${base2}/api/dashboard/progress/sync`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ items: [{ itemId: '' }] })
            });
            assert.strictEqual(res.status, 400);
        });

        await test('POST /progress يرفض المعرّف الخطر بـ 400 ويقبل slug عربياً (404 لعدم وجوده)', async () => {
            const bad = await fetch(`${base2}/api/dashboard/progress/bad$id`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ completedModules: [0] })
            });
            assert.strictEqual(bad.status, 400);

            const ar = await fetch(`${base2}/api/dashboard/progress/${encodeURIComponent('كورس-اختبار')}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ completedModules: [0] })
            });
            assert.strictEqual(ar.status, 404);
        });
    } finally {
        srv2.close();
        require.cache[authPath] = origAuthEntry;
        if (origDashEntry) require.cache[dashPath] = origDashEntry;
        else delete require.cache[dashPath];

        User.findById = origUserFindById;
        System.find = origSystemFind;
        Article.aggregate = origArticleAggregate;
        Article.find = origArticleFind;
        Article.findOne = origArticleFindOne;
        Deck.find = origDeckFind;
        Deck.findOne = origDeckFindOne;
    }

    console.log(`\n=== النتيجة النهائية: ${passed} ناجح | ${failed} فاشل ===\n`);
    process.exit(failed > 0 ? 1 : 0);
})();