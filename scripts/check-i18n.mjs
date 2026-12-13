import fs from 'node:fs';
import path from 'node:path';

const viPath = path.resolve('src/i18n/dictionaries/vi.json');
const enPath = path.resolve('src/i18n/dictionaries/en.json');

if (!fs.existsSync(viPath) || !fs.existsSync(enPath)) {
  console.log('[check:i18n] Chua co tu dien (khoi tao o Buoc 3) — SKIP an toan.');
  process.exit(0);
}

const flatten = (obj, prefix = '') =>
  Object.entries(obj).reduce((acc, [k, v]) => {
    const key = prefix ? prefix + '.' + k : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      Object.assign(acc, flatten(v, key));
    } else {
      acc[key] = String(v);
    }
    return acc;
  }, {});

const vi = flatten(JSON.parse(fs.readFileSync(viPath, 'utf8')));
const en = flatten(JSON.parse(fs.readFileSync(enPath, 'utf8')));

const missingInEn = Object.keys(vi).filter((k) => !(k in en));
const missingInVi = Object.keys(en).filter((k) => !(k in vi));

if (missingInEn.length || missingInVi.length) {
  console.error('[check:i18n] LOI LECH TU DIEN VN/EN:', { missingInEn, missingInVi });
  process.exit(1);
}

console.log('[check:i18n] PASS — Dong bo 1:1 tong cong ' + Object.keys(vi).length + ' khoa VN/EN.');
