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
        limit: () => chain,
        lean: () => Promise.resolve(value),
        then: (resolve, reject) => Promise.resolve(value).then(resolve, reject),
        catch: (reject) => Promise.resolve(value).catch(reject)
    };
    return chain;
}

(async () => {
    console.log('\n=== XERIV Phase 4 Final Verification ===\n');

    // 1) Syntax check
    for (const rel of [
        'middleware/securityMiddleware.js',
        'models/AuditLog.js',
        'models/User.js',
        'routes/accountRoutes.js',
        'server.js'
    ]) {
        await test(`node --check ${rel}`, () => {
            execFileSync(process.execPath, ['--check', path.join(root, rel)], { stdio: 'pipe' });
        });
    }

    // 2) Static security checks
    await test('server.js خالٍ من روابط Markdown ويدعم /health ويرفض * في الإنتاج', () => {
        const txt = fs.readFileSync(path.join(root, 'server.js'), 'utf8');
        assert(!txt.includes('[http://') && !txt.includes('[https://'), 'server.js يحتوي رابط Markdown مكسور');
        assert(txt.includes("http://localhost:5173,http://127.0.0.1:5173"), 'قائمة CORS المحلية غير مصححة');
        assert(txt.includes("rawOrigins.includes('*')"), 'server.js لا يرفض wildcard * في الإنتاج');
        assert(txt.includes("app.get('/health'"), 'server.js يفتقد نقطة /health');
        assert(txt.includes('guardRequestKeys') && txt.includes('sanitizeBody') && txt.includes('helmet('));
    });

    await test('accountRoutes.js و User.js و AuditLog.js مستوفية لقواعد العزل والتدقيق', () => {
        const acc = fs.readFileSync(path.join(root, 'routes/accountRoutes.js'), 'utf8');
        const usr = fs.readFileSync(path.join(root, 'models/User.js'), 'utf8');
        const aud = fs.readFileSync(path.join(root, 'models/AuditLog.js'), 'utf8');

        assert(!acc.includes("status: 'failed'"), "accountRoutes.js لا يزال يستخدم status: 'failed'");
        assert(acc.includes("status: 'failure'"), "accountRoutes.js لا يستخدم status: 'failure'");
        assert(acc.includes('password: user.password'), 'password/change يفتقد مقارنة ذرية ضد السباق');
        assert(usr.includes('strict: true'), 'User.js يفتقد strict: true');
        assert(aud.includes('strict: true'), 'AuditLog.js يفتقد strict: true');
        for (const f of ['delete ret.password', 'delete ret.googleId', 'delete ret.tokenVersion', 'delete ret.failedLoginAttempts', 'delete ret.lockUntil', 'delete ret.__v']) {
            assert(usr.includes(f), `User.js toJSON يفتقد ${f}`);
        }
    });

    // 3) Clean module load check (models + routes, without starting DB)
    await test('تحميل نماذج ومسارات الشطر 4 دون تحذيرات فهرس مكرر أو express-rate-limit', () => {
        const loader = [
            "require('./models/AuditLog');",
            "require('./models/User');",
            "require('./routes/accountRoutes');",
            "console.log('PHASE4_MODULES_OK');"
        ].join(' ');
        const res = spawnSync(process.execPath, ['-e', loader], {
            cwd: root,
            env: process.env,
            encoding: 'utf8'
        });
        assert.strictEqual(res.status, 0, res.stderr || res.stdout);
        assert(res.stdout.includes('PHASE4_MODULES_OK'));
        assert(!res.stderr.includes('Duplicate schema index'), res.stderr);
        assert(!res.stderr.includes('WRN_ERL_DEPRECATED_DEFAULT_EXPORT'), res.stderr);
    });

    // 4) server.js Fail-Fast boot checks (without connecting to MongoDB)
    const baseProdEnv = {
        ...process.env,
        NODE_ENV: 'production',
        MONGO_URI: 'mongodb://127.0.0.1:27017/xeriv_test',
        JWT_SECRET: 'super-strong-test-jwt-secret-0123456789abcdef',
        AUTOMATION_API_KEY: 'super-strong-test-auto-key-0123456789abcdef',
        PUBLIC_API_URL: 'https://api.xeriv.test',
        PUBLIC_WEB_URL: 'https://xeriv.test',
        ALLOWED_ORIGINS: 'https://xeriv.test'
    };

    await test('server.js Fail-Fast: رفض JWT_SECRET قصير قبل الاتصال بقاعدة البيانات', () => {
        const res = spawnSync(process.execPath, ['server.js'], {
            cwd: root,
            env: { ...baseProdEnv, JWT_SECRET: 'too-short' },
            encoding: 'utf8',
            timeout: 8000
        });
        assert.notStrictEqual(res.status, 0, 'يجب أن يفشل الإقلاع مع JWT_SECRET قصير');
        assert(res.stderr.includes('JWT_SECRET'), res.stderr);
    });

    await test('server.js Fail-Fast: رفض ALLOWED_ORIGINS=* في الإنتاج', () => {
        const res = spawnSync(process.execPath, ['server.js'], {
            cwd: root,
            env: { ...baseProdEnv, ALLOWED_ORIGINS: '*' },
            encoding: 'utf8',
            timeout: 8000
        });
        assert.notStrictEqual(res.status, 0, 'يجب أن يفشل الإقلاع مع wildcard * في الإنتاج');
        assert(res.stderr.includes('wildcard') || res.stderr.includes('ALLOWED_ORIGINS'), res.stderr);
    });

    await test('server.js Fail-Fast: رفض نطاق HTTP غير آمن في ALLOWED_ORIGINS بالإنتاج', () => {
        const res = spawnSync(process.execPath, ['server.js'], {
            cwd: root,
            env: { ...baseProdEnv, ALLOWED_ORIGINS: 'http://insecure.xeriv.test' },
            encoding: 'utf8',
            timeout: 8000
        });
        assert.notStrictEqual(res.status, 0, 'يجب أن يرفض http:// في ALLOWED_ORIGINS بالإنتاج');
        assert(res.stderr.includes('ALLOWED_ORIGINS') || res.stderr.includes('CORS'), res.stderr);
    });

    await test('server.js Fail-Fast: رفض MONGO_URI ببروتوكول خاطئ', () => {
        const res = spawnSync(process.execPath, ['server.js'], {
            cwd: root,
            env: { ...baseProdEnv, MONGO_URI: 'postgres://localhost/db' },
            encoding: 'utf8',
            timeout: 8000
        });
        assert.notStrictEqual(res.status, 0, 'يجب أن يرفض MONGO_URI غير صالح');
        assert(res.stderr.includes('MONGO_URI'), res.stderr);
    });

    // 5) Mongoose schema checks (async validate(), zero deprecation warnings)
    const AuditLog = require(path.join(root, 'models/AuditLog'));
    const User = require(path.join(root, 'models/User'));
    const security = require(path.join(root, 'middleware/securityMiddleware'));

    await test('AuditLog: قبول success/failure/denied ورفض failed وإسقاط الحقول الغريبة', async () => {
        for (const st of ['success', 'failure', 'denied']) {
            const doc = new AuditLog({
                actorName: 'Admin',
                actorRole: 'admin',
                action: 'test.action',
                target: 'target',
                status: st,
                junkField: 'drop-me'
            });
            await doc.validate();
            assert.strictEqual(doc.get('junkField'), undefined);
        }

        let failedRejected = false;
        try {
            await new AuditLog({
                actorName: 'Admin',
                actorRole: 'admin',
                action: 'test',
                target: 'target',
                status: 'failed'
            }).validate();
        } catch {
            failedRejected = true;
        }
        assert(failedRejected, "AuditLog يجب أن يرفض 'failed' مباشرةً");
    });

    await test('User: إخفاء الحقول الحساسة في toJSON، حماية avatar القديم، وتحويل googleId الفارغ إلى undefined', async () => {
        const u = new User({
            fullName: 'Seif Tester',
            email: 'seif@xeriv.test',
            password: 'hashed-value-123',
            googleId: '',
            tokenVersion: 3,
            failedLoginAttempts: 1,
            lockUntil: new Date(),
            unknownProp: 'drop-me'
        });
        await u.validate();
        assert.strictEqual(u.googleId, undefined, "googleId الفارغ يجب أن يتحوّل إلى undefined");
        assert.strictEqual(u.get('unknownProp'), undefined, 'strict:true لم يُسقط الحقل الغريب');

        const json = u.toJSON();
        for (const secret of ['password', 'googleId', 'tokenVersion', 'failedLoginAttempts', 'lockUntil', '__v']) {
            assert.strictEqual(json[secret], undefined, `toJSON سرّب ${secret}`);
        }
        assert.strictEqual(u.toObject().password, 'hashed-value-123', 'toObject يجب أن يحتفظ بـ password للاستخدام الداخلي');

        let badAvatar = false;
        try {
            await new User({
                fullName: 'Bad Avatar',
                email: 'bad@xeriv.test',
                password: 'hashed-value-123',
                avatar: 'javascript:alert(1)'
            }).validate();
        } catch {
            badAvatar = true;
        }
        assert(badAvatar, 'يجب رفض avatar بـ javascript:');

        const prevEnv = process.env.NODE_ENV;
        process.env.NODE_ENV = 'production';
        try {
            const legacy = new User();
            legacy.init({
                _id: '507f1f77bcf86cd799439011',
                fullName: 'Legacy User',
                email: 'legacy@xeriv.test',
                authProvider: 'google',
                avatar: 'http://localhost:5000/old-avatar.png'
            });
            legacy.fullName = 'Legacy Updated';
            await legacy.validate();
        } finally {
            process.env.NODE_ENV = prevEnv;
        }
    });

    await test('normalizeAuditStatus: حساسيته لحالة الأحرف والإغلاق الآمن (Fail-Closed)', async () => {
        const captured = [];
        const mockModel = { create: async (d) => { captured.push(d); return d; } };
        const cases = [
            ['success', 'success'],
            ['SUCCESS', 'success'],
            ['failure', 'failure'],
            ['FAILED', 'failure'],
            ['error', 'failure'],
            ['blocked', 'denied'],
            ['REJECTED', 'denied'],
            ['unexpected_custom_value', 'failure']
        ];
        for (const [input] of cases) {
            await security.writeAuditLog(mockModel, {
                req: { ip: '127.0.0.1', headers: {} },
                actor: { fullName: 'T', role: 'admin' },
                action: 'norm_test',
                target: 't',
                status: input
            });
        }
        for (let i = 0; i < cases.length; i += 1) {
            const [input, expected] = cases[i];
            assert.strictEqual(captured[i].status, expected, `${input} => ${captured[i].status} (توقع ${expected})`);
            await new AuditLog(captured[i]).validate();
        }
    });

    // 6) Unauthenticated 401 checks for all accountRoutes endpoints
    const appUnauth = express();
    appUnauth.use(express.json({ limit: '1mb' }));
    appUnauth.use('/api/account', require(path.join(root, 'routes/accountRoutes')));
    const srv1 = await new Promise((resolve) => {
        const s = appUnauth.listen(0, '127.0.0.1', () => resolve(s));
    });
    const base1 = `http://127.0.0.1:${srv1.address().port}`;
    try {
        const endpoints = [
            ['GET', '/api/account'],
            ['PATCH', '/api/account/profile'],
            ['POST', '/api/account/avatar'],
            ['DELETE', '/api/account/avatar'],
            ['POST', '/api/account/password/change'],
            ['POST', '/api/account/password/set'],
            ['POST', '/api/account/sessions/revoke-others']
        ];
        for (const [method, url] of endpoints) {
            await test(`حماية ${method} ${url} (401 دون توكن)`, async () => {
                const res = await fetch(`${base1}${url}`, {
                    method,
                    headers: method === 'PATCH' || method === 'POST' ? { 'Content-Type': 'application/json' } : {},
                    body: method === 'PATCH' || method === 'POST' ? '{}' : undefined
                });
                assert.strictEqual(res.status, 401, `توقع 401 وعاد ${res.status}`);
            });
        }
    } finally {
        srv1.close();
    }

    // 7) Authenticated behavior & race-condition checks
    const mockUserId = '507f1f77bcf86cd799439011';
    const currentHash = bcrypt.hashSync('OldPass#12345', 4);
    const authPath = require.resolve(path.join(root, 'middleware/authMiddleware'));
    const accPath = require.resolve(path.join(root, 'routes/accountRoutes'));
    const origAuth = require.cache[authPath];
    const origAcc = require.cache[accPath];

    const origFindById = User.findById;
    const origFindOneAndUpdate = User.findOneAndUpdate;
    const origAuditCreate = AuditLog.create;

    const capturedAudits = [];
    let nextFindOneAndUpdateResult = null;
    let nextRecheckActive = true;

    const makeMockUser = () => {
        const raw = {
            _id: mockUserId,
            fullName: 'Client Name',
            email: 'client@xeriv.test',
            role: 'client',
            authProvider: 'hybrid',
            isActive: true,
            password: currentHash,
            googleId: 'g-sub-999',
            avatar: '/uploads/avatars/avatar_old_1234.webp',
            tokenVersion: 2,
            failedLoginAttempts: 0,
            lockUntil: null,
            __v: 1
        };
        return { ...raw, toObject: () => ({ ...raw }) };
    };

    User.findById = () => makeChain({ ...makeMockUser(), isActive: nextRecheckActive });
    User.findOneAndUpdate = () => makeChain(nextFindOneAndUpdateResult);
    AuditLog.create = async (doc) => { capturedAudits.push(doc); return doc; };

    require.cache[authPath] = {
        id: authPath,
        filename: authPath,
        loaded: true,
        exports: {
            ...origAuth.exports,
            protect: (req, _res, next) => {
                req.user = { id: mockUserId, role: 'client' };
                next();
            },
            signUserToken: () => 'new-signed-token'
        }
    };
    delete require.cache[accPath];

    const appAuth = express();
    appAuth.use(express.json({ limit: '1mb' }));
    appAuth.use('/api/account', require(accPath));
    const srv2 = await new Promise((resolve) => {
        const s = appAuth.listen(0, '127.0.0.1', () => resolve(s));
    });
    const base2 = `http://127.0.0.1:${srv2.address().port}`;

    try {
        await test('GET /api/account يزيل الحقول الحساسة من user ويعرض أعلام الأمان', async () => {
            nextRecheckActive = true;
            const res = await fetch(`${base2}/api/account`);
            assert.strictEqual(res.status, 200);
            const body = await res.json();
            assert.strictEqual(body.user.hasPassword, true);
            assert.strictEqual(body.user.hasGoogle, true);
            for (const s of ['password', 'googleId', 'tokenVersion', 'failedLoginAttempts', 'lockUntil', '__v']) {
                assert.strictEqual(body.user[s], undefined, `تم تسريب ${s} داخل user`);
            }
            assert.strictEqual(body.security.canChangePassword, true);
        });

        await test('PATCH /api/account/profile يرفض الجسم الفارغ بـ 400 والاسم القصير بـ 400', async () => {
            const r1 = await fetch(`${base2}/api/account/profile`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({})
            });
            assert.strictEqual(r1.status, 400);

            const r2 = await fetch(`${base2}/api/account/profile`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ fullName: 'A' })
            });
            assert.strictEqual(r2.status, 400);
        });

        await test('POST /api/account/avatar يرفض ملف SVG بـ 400', async () => {
            const fd = new FormData();
            fd.append(
                'avatar',
                new Blob(['<svg xmlns="http://www.w3.org/2000/svg"></svg>'], { type: 'image/svg+xml' }),
                'evil.svg'
            );
            const res = await fetch(`${base2}/api/account/avatar`, { method: 'POST', body: fd });
            assert.strictEqual(res.status, 400);
        });

        await test('POST /password/change بكلمة حالية خاطئة يرجع 400 (لا 401) ويسجل status=failure', async () => {
            capturedAudits.length = 0;
            const res = await fetch(`${base2}/api/account/password/change`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    currentPassword: 'WrongPassword#99',
                    newPassword: 'BrandNew#Password2026'
                })
            });
            assert.strictEqual(res.status, 400, `توقع 400 وعاد ${res.status}`);
            assert.strictEqual(capturedAudits.length, 1);
            assert.strictEqual(capturedAudits[0].status, 'failure');
        });

        await test('POST /password/change يصد سباق تعليق الحساب أثناء التحديث بـ 403', async () => {
            nextFindOneAndUpdateResult = null;
            nextRecheckActive = false;
            User.findById = (() => {
                let calls = 0;
                return () => {
                    calls += 1;
                    // الاستدعاء الأول يرى الحساب نشطاً، والثاني بعد فشل التحديث يراه معلّقاً
                    return makeChain({ ...makeMockUser(), isActive: calls === 1 });
                };
            })();
            const res = await fetch(`${base2}/api/account/password/change`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    currentPassword: 'OldPass#12345',
                    newPassword: 'BrandNew#Password2026'
                })
            });
            assert.strictEqual(res.status, 403, `توقع 403 وعاد ${res.status}`);
        });

        await test('DELETE /api/account/avatar يصد حذف الحساب بالتزامن بـ 403 دون انهيار 500', async () => {
            User.findById = () => makeChain({ ...makeMockUser(), isActive: true });
            nextFindOneAndUpdateResult = null;
            const res = await fetch(`${base2}/api/account/avatar`, { method: 'DELETE' });
            assert.strictEqual(res.status, 403, `توقع 403 وعاد ${res.status}`);
        });
    } finally {
        srv2.close();
        require.cache[authPath] = origAuth;
        if (origAcc) require.cache[accPath] = origAcc;
        else delete require.cache[accPath];

        User.findById = origFindById;
        User.findOneAndUpdate = origFindOneAndUpdate;
        AuditLog.create = origAuditCreate;
    }

    console.log(`\n=== النتيجة النهائية: ${passed} ناجح | ${failed} فاشل ===\n`);
    process.exit(failed > 0 ? 1 : 0);
})();