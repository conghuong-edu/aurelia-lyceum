'use client';

import Link from 'next/link';
import { FileCode2, Shuffle } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';

export function LyceumActionsBar() {
  const { t } = useAppContext();
  return (
    <div className="flex flex-wrap gap-3">
      <Link
        href="/lyceum/ingest"
        className="al-label inline-flex items-center gap-2 rounded-lg bg-[#E6C24A] px-4 py-2.5 font-semibold text-[#0B1320] hover:bg-[#F3D35E]"
      >
        <FileCode2 className="h-4 w-4" />
        {t('ingest.openIngestBtn')}
      </Link>
      <Link
        href="/lyceum/matrix"
        className="al-label inline-flex items-center gap-2 rounded-lg border border-[#1E6F8C] bg-[#131D2E] px-4 py-2.5 font-semibold text-[#F1ECE1] hover:border-[#E6C24A]"
      >
        <Shuffle className="h-4 w-4 text-[#E6C24A]" />
        {t('matrix.openMatrixBtn')}
      </Link>
          <Link
            href="/lyceum/knowledge-tree"
            className="inline-flex items-center gap-2 rounded-xl border border-[#E6C24A]/65 bg-[#0B1320] px-4 py-2 text-xs font-bold text-[#E6C24A] transition hover:border-[#E6C24A] hover:bg-[#131D2E]"
          >
            <span>Cây Tri thức &amp; Lộ trình (Lớp 1 → ĐH)</span>
          </Link>
    </div>
  );
}
