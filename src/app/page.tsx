'use client';

import { useState } from 'react';
import { useAppContext } from '@/i18n/AppProviders';
import { DualHorizontalScrollContainer } from '@/components/ui/DualHorizontalScrollContainer';
import { CenteredNumericPagination } from '@/components/ui/CenteredNumericPagination';

export default function HomePage() {
  const { t, renderMode, weather } = useAppContext();
  const [page, setPage] = useState(1);

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#24324A] bg-[#131D2E] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="al-heading text-[#E6C24A]">
            {t('ui.brandName')} — {t('ui.brandTagline')}
          </h1>
          <span className="al-label rounded-full border border-[#1E6F8C] bg-[#0B1320] px-3 py-1 text-[#F1ECE1]">
            {t('ui.guestMode')} · {renderMode.toUpperCase()} · {t('mythos.weather_' + weather)}
          </span>
        </div>
        <p className="al-body mt-3 text-[#F1ECE1]/90">
          {t('mythos.lyceum')} · {t('mythos.alexandria')} · {t('mythos.atlantis')} — {t('stem.ai8Layers')} &amp; {t('stem.hybridParser')}.
        </p>
      </section>

      <section className="rounded-xl border border-[#24324A] bg-[#131D2E] p-5">
        <h2 className="al-heading">{t('ui.demoTableTitle')}</h2>
        <p className="al-label mt-1 mb-4">{t('ui.scrollHint')}</p>

        <DualHorizontalScrollContainer>
          <table className="w-[1080px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#24324A] bg-[#0B1320]">
                <th className="al-label px-4 py-2.5">{t('math.curriculumTree')}</th>
                <th className="al-label px-4 py-2.5">{t('math.topicTree')}</th>
                <th className="al-label px-4 py-2.5">{t('math.cognitiveLevel')}</th>
                <th className="al-label px-4 py-2.5">{t('math.questionFormat')}</th>
                <th className="al-label px-4 py-2.5">{t('math.difficultyP')}</th>
                <th className="al-label px-4 py-2.5">{t('math.discriminationD')}</th>
                <th className="al-label px-4 py-2.5">{t('math.distractorAnalysis')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#24324A]">
              <tr>
                <td className="al-body px-4 py-3">{t('mythos.lyceum')} (P.{page})</td>
                <td className="al-body px-4 py-3">{t('math.variationTable')}</td>
                <td className="al-body px-4 py-3">{t('math.highOrderApp')}</td>
                <td className="al-body px-4 py-3">\choice</td>
                <td className="al-body px-4 py-3 text-[#E6C24A]">0.62</td>
                <td className="al-body px-4 py-3 text-[#1E6F8C]">0.44</td>
                <td className="al-label px-4 py-3">A: 62% | B: 18% | C: 12% | D: 8%</td>
              </tr>
            </tbody>
          </table>
        </DualHorizontalScrollContainer>

        <CenteredNumericPagination currentPage={page} totalPages={5} onPageChange={setPage} />
      </section>
    </div>
  );
}
