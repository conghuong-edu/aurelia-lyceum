import fs from 'node:fs';
import path from 'node:path';

let failures = 0;

function check(condition, okMsg, failMsg) {
  if (condition) {
    console.log('[PASS] ' + okMsg);
  } else {
    console.error('[FAIL] ' + failMsg);
    failures += 1;
  }
}

// 1. Kiem tra du cac route & tep phat hanh bat buoc
const requiredFiles = [
  'src/app/page.tsx',
  'src/app/(auth)/login/page.tsx',
  'src/app/(realm)/realm/page.tsx',
  'src/app/(lyceum)/lyceum/page.tsx',
  'src/app/(lyceum)/lyceum/ingest/page.tsx',
  'src/app/(lyceum)/lyceum/matrix/page.tsx',
  'src/app/(olympus)/olympus/page.tsx',
  'src/app/journal/page.tsx',
  'src/app/agora/page.tsx',
  'src/app/billing/page.tsx',
  'src/app/legal/page.tsx',
  'src/app/robots.ts',
  'src/app/sitemap.ts',
  'src/app/manifest.ts',
  'src/app/error.tsx',
  'src/app/global-error.tsx',
  'src/app/not-found.tsx',
  'src/app/api/health/route.ts',
  'src/app/api/telemetry/client-error/route.ts',
  'vercel.json',
  '.github/workflows/ci-cd.yml',
];

for (const rel of requiredFiles) {
  check(
    fs.existsSync(path.resolve(rel)),
    'Route/Asset ready: ' + rel,
    'Missing required release file: ' + rel
  );
}

// 2. Kiem tra doi xung 1:1 tu dien VN <-> EN
function flattenKeys(obj, prefix = '') {
  const out = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? prefix + '.' + k : k;
    if (typeof v === 'object' && v !== null && !Array.isArray(v)) {
      out.push(...flattenKeys(v, full));
    } else {
      out.push(full);
    }
  }
  return out.sort();
}

const viDict = JSON.parse(fs.readFileSync(path.resolve('src/i18n/dictionaries/vi.json'), 'utf8'));
const enDict = JSON.parse(fs.readFileSync(path.resolve('src/i18n/dictionaries/en.json'), 'utf8'));
const viKeys = flattenKeys(viDict);
const enKeys = flattenKeys(enDict);
const missingInEn = viKeys.filter((k) => !enKeys.includes(k));
const missingInVi = enKeys.filter((k) => !viKeys.includes(k));

check(
  missingInEn.length === 0 && missingInVi.length === 0,
  'i18n parity 1:1 (' + viKeys.length + ' keys VN/EN)',
  'i18n mismatch: missingInEn=' + missingInEn.join(',') + ' missingInVi=' + missingInVi.join(',')
);

// 3. Quet chong lot khoa bi mat & chong loi tuong phan nut vang trong src/
function walkSrc(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkSrc(full, out);
    } else if (/\.(ts|tsx|css)$/.test(entry.name) && !entry.name.endsWith('.d.ts')) {
      out.push(full);
    }
  }
  return out;
}

const srcFiles = walkSrc(path.resolve('src'));
const secretLeaks = [];
const badContrast = [];

for (const file of srcFiles) {
  const txt = fs.readFileSync(file, 'utf8');
  const rel = path.relative(process.cwd(), file);
  if (/AIzaSy[0-9A-Za-z_-]{20,}/.test(txt) || /sk-proj-[0-9A-Za-z_-]{20,}/.test(txt)) {
    secretLeaks.push(rel);
  }
  if (/bg-\[#E6C24A\](?!\/)[^"'\n]*\s+text-(?:white|\[#F1ECE1\]|\[#F8FAFC\])/.test(txt)) {
    badContrast.push(rel);
  }
}

check(
  secretLeaks.length === 0,
  'Zero hardcoded API secrets inside src/ (' + srcFiles.length + ' files scanned)',
  'Hardcoded secret detected in: ' + secretLeaks.join(', ')
);

check(
  badContrast.length === 0,
  'Gold CTA contrast audit clean across all src/ components',
  'Light text on gold background detected in: ' + badContrast.join(', ')
);

if (failures > 0) {
  console.error('\n[AUDIT FAILED] ' + failures + ' issue(s) need attention.');
  process.exit(1);
}

console.log('\n=== [AUDIT PASS] AURELIA LYCEUM DAT CHUAN PHAT HANH CONG KHAI ===');
