'use client';

import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';

export function AccessDeniedCard() {
  const { t } = useAppContext();
  return (
    <div className="mx-auto max-w-lg rounded-xl border border-[#E6C24A]/40 bg-[#131D2E] p-6 text-center">
      <ShieldAlert className="mx-auto h-10 w-10 text-[#E6C24A]" />
      <h1 className="al-heading mt-3 text-[#E6C24A]">{t('ui.accessDeniedTitle')}</h1>
      <p className="al-body mt-2 text-[#9FB0C8]">{t('ui.accessDeniedBody')}</p>
      <div className="mt-5 flex justify-center gap-3">
        <Link
          href="/"
          className="al-label rounded-lg border border-[#24324A] bg-[#0B1320] px-4 py-2 text-[#F1ECE1] hover:border-[#E6C24A]"
        >
          {t('ui.backHome')}
        </Link>
        <Link
          href="/login"
          className="al-label rounded-lg bg-[#E6C24A] px-4 py-2 font-semibold text-[#0B1320]"
        >
          {t('ui.login')}
        </Link>
      </div>
    </div>
  );
}
