import fs from 'node:fs';
import path from 'node:path';

function writeUtf8(relPath, content) {
    const abs = path.resolve(relPath);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, 'utf8');
    console.log('[WRITE] ' + relPath);
}

// 1. Chinh nut trang dang chon trong CenteredNumericPagination.tsx
writeUtf8(
    'src/components/ui/CenteredNumericPagination.tsx',
    `'use client';

import { useAppContext } from '@/i18n/AppProviders';

interface Props {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function CenteredNumericPagination({ currentPage, totalPages, onPageChange }: Props) {
  const { t } = useAppContext();
  if (totalPages <= 1) return null;

  const pages: number[] = [];
  const start = Math.max(1, currentPage - 2);
  const end = Math.min(totalPages, currentPage + 2);
  for (let i = start; i <= end; i += 1) pages.push(i);

  return (
    <nav aria-label="Pagination" className="mt-6 flex items-center justify-center gap-1.5">
      <button
        type="button"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        className="al-label rounded-md border border-[#33486B] bg-[#131D2E] px-3 py-1.5 font-medium text-[#F8FAFC] disabled:opacity-40 hover:border-[#E6C24A] hover:text-[#E6C24A]"
      >
        {t('ui.prevPage')}
      </button>

      {pages.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onPageChange(p)}
          className={
            p === currentPage
              ? 'al-label rounded-md border border-[#F3D35E] bg-[#E6C24A] px-3 py-1.5 font-bold text-[#0B1320] shadow-sm'
              : 'al-label rounded-md border border-[#33486B] bg-[#131D2E] px-3 py-1.5 font-medium text-[#F8FAFC] hover:border-[#E6C24A] hover:text-[#E6C24A]'
          }
        >
          {p}
        </button>
      ))}

      <button
        type="button"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        className="al-label rounded-md border border-[#33486B] bg-[#131D2E] px-3 py-1.5 font-medium text-[#F8FAFC] disabled:opacity-40 hover:border-[#E6C24A] hover:text-[#E6C24A]"
      >
        {t('ui.nextPage')}
      </button>
    </nav>
  );
}
`
);

// 2. Quet hang loat cac tep .tsx / .ts trong src/ de chuan hoa sac vang #E6C24A & hover #F3D35E
function walkSrc(dir, out = []) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            walkSrc(full, out);
        } else if (/\.(tsx|ts)$/.test(entry.name) && !entry.name.endsWith('.d.ts')) {
            out.push(full);
        }
    }
    return out;
}

const srcFiles = walkSrc(path.resolve('src'));
let updatedCount = 0;

for (const filePath of srcFiles) {
    const orig = fs.readFileSync(filePath, 'utf8');
    const next = orig
        .replaceAll('bg-[#D4AF37]', 'bg-[#E6C24A]')
        .replaceAll('hover:bg-[#e1be4d]', 'hover:bg-[#F3D35E]')
        .replaceAll('text-[#D4AF37]', 'text-[#E6C24A]')
        .replaceAll('hover:text-[#D4AF37]', 'hover:text-[#F3D35E]')
        .replaceAll('border-[#D4AF37]', 'border-[#E6C24A]')
        .replaceAll('hover:border-[#D4AF37]', 'hover:border-[#E6C24A]')
        .replaceAll('bg-[#D4AF37]/15', 'bg-[#E6C24A]/15')
        .replaceAll('bg-[#D4AF37]/20', 'bg-[#E6C24A]/20');

    if (next !== orig) {
        fs.writeFileSync(filePath, next, 'utf8');
        updatedCount += 1;
        console.log('[GOLD SYNC] ' + path.relative(process.cwd(), filePath));
    }
}

console.log(`\n=== HOAN TAT DONG BO MAU VANG HANG LOAT (${updatedCount} TEP CAP NHAT) ===`);