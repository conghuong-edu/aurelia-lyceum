'use client';

import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';

export function BackToTopButton() {
  const { t } = useAppContext();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label={t('ui.backToTop')}
      title={t('ui.backToTop')}
      className="fixed right-5 bottom-20 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-[#E6C24A]/60 bg-[#131D2E]/95 text-[#E6C24A] shadow-lg transition hover:bg-[#E6C24A] hover:text-[#0B1320]"
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
}
