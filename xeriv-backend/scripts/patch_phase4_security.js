const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const abs = path.join(process.cwd(), 'middleware', 'securityMiddleware.js');
if (!fs.existsSync(abs)) throw new Error('middleware/securityMiddleware.js غير موجود');

const original = fs.readFileSync(abs, 'utf8');
const fnRe = /const normalizeAuditStatus = \(status\) => \{[\s\S]*?\};/;

if (!fnRe.test(original)) {
    throw new Error('لم يُعثر على الدالة normalizeAuditStatus داخل securityMiddleware.js');
}

const replacement = [
    'const normalizeAuditStatus = (status) => {',
    "    const s = String(status || '').trim().toLowerCase();",
    "    if (s === 'success' || s === 'failure' || s === 'denied') return s;",
    "    if (s === 'failed' || s === 'error' || s === 'err' || s === 'fail') return 'failure';",
    "    if (s === 'blocked' || s === 'forbidden' || s === 'unauthorized' || s === 'rejected') return 'denied';",
    "    return 'failure';",
    '};'
].join('\n');

const updated = original.replace(fnRe, replacement);
if (updated !== original) {
    fs.writeFileSync(abs, updated, 'utf8');
    try {
        execFileSync(process.execPath, ['--check', abs], { stdio: 'pipe' });
    } catch (err) {
        fs.writeFileSync(abs, original, 'utf8');
        throw new Error(`فشل node --check وتمت الاستعادة: ${err.message}`);
    }
    console.log('✅ [securityMiddleware.js] تم تشديد normalizeAuditStatus (Fail-Closed).');
} else {
    console.log('ℹ️ [securityMiddleware.js] محدّث مسبقاً.');
}