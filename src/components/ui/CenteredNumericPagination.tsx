'use client';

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
