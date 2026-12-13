'use client';

import React, { useMemo } from 'react';
import { Award, CheckCircle2, Compass } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import {
  MYTHOS_HEROES,
  computeHeroBadgeSummary,
  type HeroId,
} from '@/modules/realm-engine';

interface HeroRosterBarProps {
  selectedHeroId: HeroId | null;
  unlockedBadgeIds: string[];
  onSelectHero: (heroId: HeroId) => void;
  onResetCamera: () => void;
}

export function HeroRosterBar({
  selectedHeroId,
  unlockedBadgeIds,
  onSelectHero,
  onResetCamera,
}: HeroRosterBarProps) {
  const { locale, t } = useAppContext();
  const summary = useMemo(
    () => computeHeroBadgeSummary(unlockedBadgeIds),
    [unlockedBadgeIds]
  );

  return (
    <div className="rounded-xl border border-[#24324A] bg-[#131D2E]/92 p-2.5 text-[#F1ECE1] shadow-lg backdrop-blur-md">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <Award className="h-4 w-4 text-[#E6C24A]" />
          <span className="text-xs font-semibold text-[#E6C24A]">
            {t('mythosHeroes.rosterTitle')}
          </span>
          <span className="rounded-full bg-[#0B1320] px-2 py-0.5 font-mono text-[11px] text-emerald-300">
            {summary.unlockedCount}/{summary.totalHeroes}
          </span>
        </div>

        {selectedHeroId && (
          <button
            type="button"
            onClick={onResetCamera}
            className="inline-flex items-center gap-1 rounded-md border border-[#24324A] bg-[#0B1320] px-2 py-0.5 text-[11px] text-[#E6C24A] hover:border-[#E6C24A]"
          >
            <Compass className="h-3 w-3" />
            <span>{t('mythosHeroes.resetCameraBtn')}</span>
          </button>
        )}
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {MYTHOS_HEROES.map((hero) => {
          const active = selectedHeroId === hero.id;
          const unlocked = unlockedBadgeIds.includes(hero.badgeId);
          return (
            <button
              key={hero.id}
              type="button"
              onClick={() => onSelectHero(hero.id)}
              className={
                'inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ' +
                (active
                  ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                  : 'border-[#24324A] bg-[#0B1320]/80 text-[#F1ECE1] hover:border-[#E6C24A]/65')
              }
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: active ? '#0B1320' : hero.accentColor }}
              />
              <span>{locale === 'vi' ? hero.nameVi : hero.nameEn}</span>
              {unlocked && (
                <CheckCircle2
                  className={active ? 'h-3.5 w-3.5 text-[#0B1320]' : 'h-3.5 w-3.5 text-emerald-400'}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
