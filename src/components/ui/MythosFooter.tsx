'use client';

import Link from 'next/link';
import { useAppContext } from '@/i18n/AppProviders';

export function MythosFooter() {
  const { t } = useAppContext();

  return (
    <footer className="mt-12 border-t border-[#24324A] bg-[#0B1320]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-6 pb-12">
        <p className="al-label">{t('ui.footerCopyright')}</p>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/legal#privacy" className="al-label hover:text-[#E6C24A]">
            {t('legal.tocPrivacy')}
          </Link>
          <Link href="/legal#terms" className="al-label hover:text-[#E6C24A]">
            {t('legal.tocTerms')}
          </Link>
          <Link href="/legal#tax" className="al-label hover:text-[#E6C24A]">
            {t('legal.tocTax')}
          </Link>
          <Link href="/legal#agora" className="al-label hover:text-[#E6C24A]">
            {t('legal.tocAgora')}
          </Link>
        </div>
      </div>
    </footer>
  );
}
