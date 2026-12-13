import fs from 'node:fs';
import path from 'node:path';

// 1. Cap nhat computeQuestionContentHash chuan hoa khoang trang truoc lenh ex_test.sty
const hashPath = path.resolve('src/modules/latex-engine/hash.ts');
let hashSrc = fs.readFileSync(hashPath, 'utf8');
hashSrc = hashSrc.replace(
    /export function computeQuestionContentHash\(rawTex: string\): string \{[\s\S]*?\n\}/,
    [
        'export function computeQuestionContentHash(rawTex: string): string {',
        '  const normalized = stripLatexComments(rawTex)',
        "    .replace(/\\s+/g, ' ')",
        "    .replace(/\\s+\\\\(choiceTF|choice|shortans|loigiai|end\\{ex\\})/g, '\\\\$1')",
        '    .trim();',
        '  return sha256Hex(normalized);',
        '}',
    ].join('\n')
);
fs.writeFileSync(hashPath, hashSrc, 'utf8');

// 2. Xuong dong sau comment %[2D1C2-3] trong ca kiem thu \shortans
const testPath = path.resolve('tests/latex-engine/parser.test.ts');
let testSrc = fs.readFileSync(testPath, 'utf8');
testSrc = testSrc.replace('%[2D1C2-3]Tính', '%[2D1C2-3]\\nTính');
fs.writeFileSync(testPath, testSrc, 'utf8');

console.log('[FIX STEP 5] Da sua sach hash.ts va parser.test.ts!');