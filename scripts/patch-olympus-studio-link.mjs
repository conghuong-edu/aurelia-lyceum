import fs from 'node:fs';
import path from 'node:path';

const targetPath = path.join(process.cwd(), 'src/components/olympus/OlympusDashboardClient.tsx');
if (!fs.existsSync(targetPath)) {
    console.error('[ERR] Khong tim thay:', targetPath);
    process.exit(1);
}

let src = fs.readFileSync(targetPath, 'utf8');

if (src.includes('/olympus/latex-studio')) {
    console.log('[OK] Nut /olympus/latex-studio da ton tai trong OlympusDashboardClient.tsx');
    process.exit(0);
}

// 1. Dam bao da import Link tu next/link
if (!/import\s+Link\s+from\s+['"]next\/link['"]/.test(src)) {
    src = src.replace(
        /(['"]use client['"];\r?\n)/,
        "$1import Link from 'next/link';\n"
    );
}

// 2. Chen nut vang #E6C24A ngay sau the </h1> dau tien cua header Olympus
const buttonSnippet = `
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Link
            href="/olympus/latex-studio"
            className="inline-flex items-center gap-2 rounded-lg border border-[#E6C24A]/70 bg-[#E6C24A] px-3.5 py-1.5 text-xs font-semibold text-[#0B1320] transition hover:opacity-90"
          >
            <span>{t('latexStudio.title')}</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>`;

const h1CloseIdx = src.indexOf('</h1>');
if (h1CloseIdx === -1) {
    console.error('[WARN] Khong tim thay the </h1> de chen tu dong. Hay dan doan JSX thu cong vao header.');
    process.exit(1);
}

const insertPos = h1CloseIdx + '</h1>'.length;
src = src.slice(0, insertPos) + buttonSnippet + src.slice(insertPos);

fs.writeFileSync(targetPath, src, 'utf8');
console.log('[PATCH] Da chen nut mo /olympus/latex-studio vao OlympusDashboardClient.tsx');