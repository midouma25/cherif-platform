const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = process.cwd();

function checkSyntax(absPath) {
    execFileSync(process.execPath, ['--check', absPath], { stdio: 'pipe' });
}

function findMatchingBraceEnd(str, openBraceIndex) {
    let depth = 0;
    let inSingle = false;
    let inDouble = false;
    let inTemplate = false;
    let inLineComment = false;
    let inBlockComment = false;

    for (let i = openBraceIndex; i < str.length; i += 1) {
        const ch = str[i];
        const next = str[i + 1];

        if (inLineComment) {
            if (ch === '\n') inLineComment = false;
            continue;
        }
        if (inBlockComment) {
            if (ch === '*' && next === '/') { inBlockComment = false; i += 1; }
            continue;
        }
        if (inSingle) {
            if (ch === '\\') { i += 1; continue; }
            if (ch === "'") inSingle = false;
            continue;
        }
        if (inDouble) {
            if (ch === '\\') { i += 1; continue; }
            if (ch === '"') inDouble = false;
            continue;
        }
        if (inTemplate) {
            if (ch === '\\') { i += 1; continue; }
            if (ch === '`') inTemplate = false;
            continue;
        }

        if (ch === '/' && next === '/') { inLineComment = true; i += 1; continue; }
        if (ch === '/' && next === '*') { inBlockComment = true; i += 1; continue; }
        if (ch === "'") { inSingle = true; continue; }
        if (ch === '"') { inDouble = true; continue; }
        if (ch === '`') { inTemplate = true; continue; }

        if (ch === '{') depth += 1;
        else if (ch === '}') {
            depth -= 1;
            if (depth === 0) return i;
        }
    }
    return -1;
}

function patchDeckEnricher() {
    const abs = path.join(root, 'services', 'deckEnricherService.js');
    if (!fs.existsSync(abs)) throw new Error('لم يتم العثور على services/deckEnricherService.js');

    const original = fs.readFileSync(abs, 'utf8');
    let count = 0;
    const updated = original.replace(/\[(https?:\/\/[^\]]+)\]\(https?:\/\/[^)]+\)/g, (_m, url) => {
        count += 1;
        return url;
    });

    if (updated.includes('[https://') || updated.includes('[http://')) {
        throw new Error('لا تزال هناك روابط Markdown غير معالجة في services/deckEnricherService.js');
    }

    if (count > 0) {
        fs.writeFileSync(abs, updated, 'utf8');
        try {
            checkSyntax(abs);
        } catch (err) {
            fs.writeFileSync(abs, original, 'utf8');
            throw new Error(`فشل node --check لملف deckEnricherService.js (تمت الاستعادة): ${err.message}`);
        }
        console.log(`✅ [deckEnricherService.js] تم إصلاح ${count} رابط Markdown.`);
    } else {
        checkSyntax(abs);
        console.log('ℹ️ [deckEnricherService.js] سليم مسبقاً (0 روابط Markdown).');
    }
}

function patchSecurityMiddleware() {
    const abs = path.join(root, 'middleware', 'securityMiddleware.js');
    if (!fs.existsSync(abs)) throw new Error('لم يتم العثور على middleware/securityMiddleware.js');

    const original = fs.readFileSync(abs, 'utf8');
    let content = original;
    const applied = [];

    // 1) Fix express-rate-limit default import deprecation
    const defaultImportRe = /const\s+rateLimit\s*=\s*require\(\s*(['"])express-rate-limit\1\s*\)\s*;/;
    const namedImportRe = /const\s*\{\s*rateLimit\b[^}]*\}\s*=\s*require\(\s*(['"])express-rate-limit\1\s*\)\s*;/;
    if (defaultImportRe.test(content)) {
        content = content.replace(defaultImportRe, "const { rateLimit } = require('express-rate-limit');");
        applied.push('تحديث استيراد express-rate-limit إلى { rateLimit }');
    } else if (namedImportRe.test(content)) {
        console.log('ℹ️ [securityMiddleware.js] يستخدم { rateLimit } مسبقاً.');
    } else {
        console.warn('⚠️ [securityMiddleware.js] لم يُرصد استيراد express-rate-limit الافتراضي.');
    }

    // 2) Add normalizeAuditStatus and apply inside writeAuditLog -> AuditLog.create({...})
    if (content.includes('normalizeAuditStatus')) {
        console.log('ℹ️ [securityMiddleware.js] يحتوي على normalizeAuditStatus مسبقاً.');
    } else {
        const fnMatch = content.match(/(?:const|let|var)\s+writeAuditLog\s*=|(?:async\s+)?function\s+writeAuditLog\b/);
        if (!fnMatch) {
            throw new Error('لم أجد الدالة writeAuditLog داخل securityMiddleware.js. أرسل الملف وسأعطيك نسخته الكاملة.');
        }

        const fnStart = fnMatch.index;
        const createCallIdx = content.indexOf('AuditLog.create(', fnStart);
        if (createCallIdx === -1) {
            throw new Error('لم أجد AuditLog.create( داخل writeAuditLog. أرسل securityMiddleware.js وسأعطيك نسخته الكاملة.');
        }

        const openBraceIdx = content.indexOf('{', createCallIdx);
        const closeBraceIdx = openBraceIdx !== -1 ? findMatchingBraceEnd(content, openBraceIdx) : -1;
        if (openBraceIdx === -1 || closeBraceIdx === -1) {
            throw new Error('تعذر تحديد حدود كائن AuditLog.create({ ... }) بأمان. أرسل securityMiddleware.js.');
        }

        let objBlock = content.slice(openBraceIdx, closeBraceIdx + 1);
        const explicitStatusRe = /([,{\n]\s*)status\s*:\s*([^,\n}]+)/;
        const shorthandStatusRe = /([,{\n]\s*)status(?=\s*(?:,|\r?\n|\}))/;

        if (explicitStatusRe.test(objBlock)) {
            objBlock = objBlock.replace(explicitStatusRe, (_m, prefix, expr) => {
                const cleanExpr = expr.trim();
                if (cleanExpr.startsWith('normalizeAuditStatus(')) return `${prefix}status: ${cleanExpr}`;
                return `${prefix}status: normalizeAuditStatus(${cleanExpr})`;
            });
        } else if (shorthandStatusRe.test(objBlock)) {
            objBlock = objBlock.replace(shorthandStatusRe, '$1status: normalizeAuditStatus(status)');
        } else {
            throw new Error('لم أجد حقل status داخل AuditLog.create({ ... }). أرسل securityMiddleware.js.');
        }

        const helper = [
            'const normalizeAuditStatus = (status) => {',
            "    if (status === 'success' || status === 'failure' || status === 'denied') return status;",
            "    if (status === 'failed' || status === 'error') return 'failure';",
            "    if (status === 'blocked' || status === 'forbidden' || status === 'unauthorized') return 'denied';",
            "    return 'success';",
            '};',
            '',
            ''
        ].join('\n');

        content =
            content.slice(0, fnStart) +
            helper +
            content.slice(fnStart, openBraceIdx) +
            objBlock +
            content.slice(closeBraceIdx + 1);

        applied.push('إضافة normalizeAuditStatus وتطبيقه داخل AuditLog.create');
    }

    if (content !== original) {
        fs.writeFileSync(abs, content, 'utf8');
        try {
            checkSyntax(abs);
        } catch (err) {
            fs.writeFileSync(abs, original, 'utf8');
            throw new Error(`فشل node --check لملف securityMiddleware.js (تمت الاستعادة): ${err.message}`);
        }
        console.log(`✅ [securityMiddleware.js] تم التحديث:\n   - ${applied.join('\n   - ')}`);
    } else {
        checkSyntax(abs);
    }
}

try {
    patchDeckEnricher();
    patchSecurityMiddleware();
    console.log('✅ اكتملت إصلاحات الشطر 1.');
} catch (err) {
    console.error('❌ خطأ في patch_phase1_fixes:', err.message);
    process.exit(1);
}