import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const TARGET_DIR = path.resolve(process.argv[2] || process.cwd());
const OUTPUT_FILE = path.join(TARGET_DIR, '.env.example');
const SELF_PATH = path.resolve(fileURLToPath(import.meta.url));

const IGNORED_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  'build',
  '.next',
  '.vite',
  'coverage',
  '.cache',
]);

const ALLOWED_EXTS = new Set([
  '.js', '.jsx', '.mjs', '.cjs',
  '.ts', '.tsx', '.mts', '.cts',
]);

// متغيرات داخلية في Vite لا تحتاج وجودها في .env.example
const IGNORED_KEYS = new Set(['MODE', 'BASE_URL', 'PROD', 'DEV', 'SSR']);

const keys = new Set();

function isValidKey(name) {
  return /^[A-Z][A-Z0-9_]*$/.test(name) && !IGNORED_KEYS.has(name);
}

function scanCode(content) {
  // 1) process.env.KEY أو import.meta.env.KEY
  const dotRegex = /(?<![\w$.])(?:process\.env|import\.meta\.env)\.([A-Z][A-Z0-9_]*)(?![A-Za-z0-9_])/g;
  for (const m of content.matchAll(dotRegex)) {
    if (isValidKey(m[1])) keys.add(m[1]);
  }

  // 2) process.env['KEY'] أو import.meta.env["KEY"]
  const bracketRegex = /(?<![\w$.])(?:process\.env|import\.meta\.env)\s*\[\s*['"`]([A-Z][A-Z0-9_]*)['"`]\s*\]/g;
  for (const m of content.matchAll(bracketRegex)) {
    if (isValidKey(m[1])) keys.add(m[1]);
  }

  // 3) const { MONGO_URI, PORT = 5001, JWT_SECRET: secret } = process.env
  const destructureRegex = /\{([^{}]*)\}\s*=\s*(?:process\.env|import\.meta\.env)(?![\w$])/g;
  for (const m of content.matchAll(destructureRegex)) {
    const cleaned = m[1]
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/(^|\s)\/\/.*$/gm, '$1');

    for (const rawPart of cleaned.split(',')) {
      const part = rawPart.trim();
      if (!part || part.startsWith('...')) continue;
      const nameMatch = part.match(/^([A-Z][A-Z0-9_]*)\s*(?:$|=|:)/);
      if (nameMatch && isValidKey(nameMatch[1])) {
        keys.add(nameMatch[1]);
      }
    }
  }
}

function scanExistingEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.replace(/^\uFEFF/, '').trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const m = trimmed.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=/);
    if (m && !IGNORED_KEYS.has(m[1])) {
      keys.add(m[1]);
    }
  }
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!IGNORED_DIRS.has(entry.name)) walk(fullPath);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (ALLOWED_EXTS.has(ext) && path.resolve(fullPath) !== SELF_PATH) {
        scanCode(fs.readFileSync(fullPath, 'utf8'));
      }
    }
  }
}

walk(TARGET_DIR);
scanExistingEnvFile(path.join(TARGET_DIR, '.env'));
scanExistingEnvFile(path.join(TARGET_DIR, '.env.local'));

const sortedKeys = [...keys].sort((a, b) => a.localeCompare(b));
const output = sortedKeys.map((k) => `${k}=`).join('\n') + (sortedKeys.length ? '\n' : '');

// UTF-8 بدون BOM
fs.writeFileSync(OUTPUT_FILE, output, 'utf8');

console.log(`Created ${OUTPUT_FILE} with ${sortedKeys.length} key(s):`);
for (const k of sortedKeys) console.log(`  - ${k}`);