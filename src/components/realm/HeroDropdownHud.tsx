'use client';

import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, ChevronDown, Compass, Navigation } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import {
  MYTHOS_HEROES,
  computeHeroBadgeSummary,
  type ArchitectureZone,
  type HeroId,
} from '@/modules/realm-engine';

interface HeroDropdownHudProps {
  selectedHeroId: HeroId | null;
  unlockedBadgeIds: string[];
  heroZones: Record<HeroId, ArchitectureZone>;
  onSelectHero: (heroId: HeroId) => void;
  onMoveHeroZone: (heroId: HeroId, zone: ArchitectureZone) => void;
  onResetCamera: () => void;
}

const ZONES: { id: ArchitectureZone; labelVi: string; labelEn: string }[] = [
  { id: 'lyceum', labelVi: 'Lyceum', labelEn: 'Lyceum' },
  { id: 'alexandria', labelVi: 'Alexandria', labelEn: 'Alexandria' },
  { id: 'atlantis', labelVi: 'Atlantis', labelEn: 'Atlantis' },
];

export function HeroDropdownHud({
  selectedHeroId,
  unlockedBadgeIds,
  heroZones,
  onSelectHero,
  onMoveHeroZone,
  onResetCamera,
}: HeroDropdownHudProps) {
  const { locale, t } = useAppContext();
  const [open, setOpen] = useState(false);

  const summary = useMemo(
    () => computeHeroBadgeSummary(unlockedBadgeIds),
    [unlockedBadgeIds]
  );

  const currentHero = useMemo(
    () => MYTHOS_HEROES.find((h) => h.id === selectedHeroId) ?? null,
    [selectedHeroId]
  );

  return (
    <div className="relative">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-2 rounded-lg border border-[#E6C24A]/50 bg-[#0B1320]/90 px-3 py-1.5 text-xs font-semibold text-[#F1ECE1] shadow-md backdrop-blur-md transition hover:border-[#E6C24A]"
        >
          <Award className="h-3.5 w-3.5 text-[#E6C24A]" />
          <span>
            {currentHero
              ? locale === 'vi'
                ? currentHero.nameVi
                : currentHero.nameEn
              : t('mythosHeroes.dropdownLabel')}
          </span>
          <span className="rounded bg-[#131D2E] px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
            {summary.unlockedCount}/{summary.totalHeroes}
          </span>
          <ChevronDown className="h-3.5 w-3.5 text-[#E6C24A]" />
        </button>

        {selectedHeroId && (
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onResetCamera();
            }}
            title={t('mythosHeroes.resetCameraBtn')}
            className="inline-flex items-center gap-1 rounded-lg border border-[#24324A] bg-[#0B1320]/90 px-2.5 py-1.5 text-xs text-[#E6C24A] shadow-md backdrop-blur-md hover:border-[#E6C24A]"
          >
            <Compass className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {open && (
        <div className="al-scrollbar absolute left-0 mt-2 max-h-[65vh] w-80 max-w-[90vw] overflow-y-auto rounded-xl border border-[#E6C24A]/40 bg-[#0B1320]/96 p-2 text-[#F1ECE1] shadow-2xl backdrop-blur-md">
          <div className="mb-1.5 flex items-center justify-between px-2 py-1 text-[11px] text-[#94A3B8]">
            <span>{t('mythosHeroes.rosterTitle')}</span>
            <span className="text-[#E6C24A]">{t('mythosHeroes.agentStatusLegend')}</span>
          </div>

          <div className="space-y-1">
            {MYTHOS_HEROES.map((hero) => {
              const active = selectedHeroId === hero.id;
              const unlocked = unlockedBadgeIds.includes(hero.badgeId);
              const currentZone = heroZones[hero.id] ?? hero.zone;

              return (
                <div
                  key={hero.id}
                  className={
                    'rounded-lg border p-2 transition ' +
                    (active
                      ? 'border-[#E6C24A] bg-[#131D2E]'
                      : 'border-[#24324A]/80 bg-[#131D2E]/45 hover:border-[#E6C24A]/50')
                  }
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectHero(hero.id);
                        setOpen(false);
                      }}
                      className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    >
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: hero.accentColor }}
                      />
                      <span className="truncate text-xs font-semibold text-[#F1ECE1]">
                        {locale === 'vi' ? hero.nameVi : hero.nameEn}
                      </span>
                      {unlocked && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />}
                    </button>

                    <span
                      className={
                        'rounded px-1.5 py-0.5 text-[10px] font-medium ' +
                        (active
                          ? 'bg-[#E6C24A]/20 text-[#E6C24A]'
                          : 'bg-[#0B1320] text-[#94A3B8]')
                      }
                    >
                      {active ? t('mythosHeroes.statusWorking') : t('mythosHeroes.statusResting')}
                    </span>
                  </div>

                  {/* Quick temple relocation pills */}
                  <div className="mt-1.5 flex items-center gap-1 pl-4">
                    <Navigation className="h-3 w-3 text-[#94A3B8]" />
                    {ZONES.map((z) => (
                      <button
                        key={z.id}
                        type="button"
                        onClick={() => onMoveHeroZone(hero.id, z.id)}
                        className={
                          'rounded px-1.5 py-0.5 text-[10px] transition ' +
                          (currentZone === z.id
                            ? 'bg-[#E6C24A] font-semibold text-[#0B1320]'
                            : 'bg-[#0B1320] text-[#94A3B8] hover:text-[#F1ECE1]')
                        }
                      >
                        {locale === 'vi' ? z.labelVi : z.labelEn}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
