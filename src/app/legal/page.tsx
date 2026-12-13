'use client';

import { ShieldCheck } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';

export default function LegalPage() {
  const { t } = useAppContext();

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#24324A] bg-[#131D2E] p-6">
        <div className="flex items-center gap-2.5 text-[#E6C24A]">
          <ShieldCheck className="h-5 w-5" />
          <h1 className="al-heading text-[#E6C24A]">{t('legal.pageTitle')}</h1>
        </div>
        <p className="al-label mt-2">{t('legal.pageSubtitle')}</p>

        <nav className="mt-4 flex flex-wrap gap-2">
          <a href="#privacy" className="al-label rounded-md border border-[#24324A] bg-[#0B1320] px-3 py-1.5 text-[#F1ECE1] hover:border-[#E6C24A]">
            {t('legal.tocPrivacy')}
          </a>
          <a href="#terms" className="al-label rounded-md border border-[#24324A] bg-[#0B1320] px-3 py-1.5 text-[#F1ECE1] hover:border-[#E6C24A]">
            {t('legal.tocTerms')}
          </a>
          <a href="#tax" className="al-label rounded-md border border-[#24324A] bg-[#0B1320] px-3 py-1.5 text-[#F1ECE1] hover:border-[#E6C24A]">
            {t('legal.tocTax')}
          </a>
          <a href="#agora" className="al-label rounded-md border border-[#24324A] bg-[#0B1320] px-3 py-1.5 text-[#F1ECE1] hover:border-[#E6C24A]">
            {t('legal.tocAgora')}
          </a>
        </nav>
      </section>

      <section id="privacy" className="scroll-mt-24 rounded-xl border border-[#24324A] bg-[#131D2E] p-6 space-y-2.5">
        <h2 className="al-heading text-[#E6C24A]">{t('legal.privacyTitle')}</h2>
        <p className="al-body">{t('legal.privacyP1')}</p>
        <p className="al-body">{t('legal.privacyP2')}</p>
        <p className="al-body">{t('legal.privacyP3')}</p>
      </section>

      <section id="terms" className="scroll-mt-24 rounded-xl border border-[#24324A] bg-[#131D2E] p-6 space-y-2.5">
        <h2 className="al-heading text-[#E6C24A]">{t('legal.termsTitle')}</h2>
        <p className="al-body">{t('legal.termsP1')}</p>
        <p className="al-body">{t('legal.termsP2')}</p>
      </section>

      <section id="tax" className="scroll-mt-24 rounded-xl border border-[#24324A] bg-[#131D2E] p-6 space-y-2.5">
        <h2 className="al-heading text-[#E6C24A]">{t('legal.taxTitle')}</h2>
        <p className="al-body">{t('legal.taxP1')}</p>
        <p className="al-body">{t('legal.taxP2')}</p>
        <p className="al-body">{t('legal.taxP3')}</p>
      </section>

      <section id="agora" className="scroll-mt-24 rounded-xl border border-[#24324A] bg-[#131D2E] p-6 space-y-2.5">
        <h2 className="al-heading text-[#E6C24A]">{t('legal.agoraTitle')}</h2>
        <p className="al-body">{t('legal.agoraP1')}</p>
        <p className="al-body">{t('legal.agoraP2')}</p>
        <p className="al-label pt-2 text-[#E6C24A]">{t('legal.lastUpdated')}</p>
      </section>
    </div>
  );
}
