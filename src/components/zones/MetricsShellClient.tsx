'use client';

import { useAppContext } from '@/i18n/AppProviders';

interface MetricCard {
  labelKey: string;
  value: number;
}

export function MetricsShellClient({
  titleKey,
  subtitleKey,
  metrics,
}: {
  titleKey: string;
  subtitleKey: string;
  metrics: MetricCard[];
}) {
  const { t } = useAppContext();
  const isAllEmpty = metrics.every((m) => m.value === 0);

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#24324A] bg-[#131D2E] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="al-heading text-[#E6C24A]">{t(titleKey)}</h1>
          <span className="al-label rounded-full border border-[#E6C24A]/50 bg-[#0B1320] px-3 py-1 text-[#E6C24A]">
            {t('ui.realDataBadge')}
          </span>
        </div>
        <p className="al-label mt-1.5">{t(subtitleKey)}</p>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m) => (
          <div key={m.labelKey} className="rounded-xl border border-[#24324A] bg-[#131D2E] p-5">
            <div className="al-label">{t(m.labelKey)}</div>
            <div className="mt-2 text-2xl font-semibold text-[#E6C24A]">{m.value}</div>
          </div>
        ))}
      </div>

      {isAllEmpty && (
        <div className="rounded-xl border border-dashed border-[#24324A] bg-[#131D2E]/60 p-6">
          <h2 className="al-body font-semibold text-[#F1ECE1]">{t('ui.emptyStateTitle')}</h2>
          <p className="al-label mt-1">{t('ui.emptyStateBody')}</p>
        </div>
      )}
    </div>
  );
}
