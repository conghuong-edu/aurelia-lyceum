'use client';

import React, { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Lock,
  Maximize2,
  Minimize2,
  PanelRightOpen,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import {
  computeRealmUnlockChain,
  getHeroById,
  normalizeZone,
  MYTHOS_HEROES,
  type ArchitectureZone,
  type HeroId,
  type RealmProgressRecord,
  type RealmRecord,
} from '@/modules/realm-engine';
import { AureliaMap2D } from '@/components/realm/AureliaMap2D';
import { SanctuaryLoopPanel } from '@/components/realm/SanctuaryLoopPanel';
import { HeroDropdownHud } from '@/components/realm/HeroDropdownHud';
import { HeroSimulationCard } from '@/components/realm/HeroSimulationCard';
import { SIX_REALM_ZONES, isEveningGatheringMode } from '@/modules/realm-engine/six-realms-plan';
import { HeroStoryPanel } from '@/components/realm/HeroStoryPanel';
import { useHeroBadges } from '@/hooks/useHeroBadges';

const AureliaWorld3D = dynamic(
  () => import('@/components/realm/AureliaWorld3D').then((m) => m.AureliaWorld3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#0B1320]">
        <span className="al-label text-[#E6C24A]">Loading Aurelia 3D Realm...</span>
      </div>
    ),
  }
);

export type RealmItem = RealmRecord;

export function RealmShellClient({
  realms,
  isGuest,
  initialProgress = {},
}: {
  realms: RealmItem[];
  isGuest: boolean;
  initialProgress?: Record<string, RealmProgressRecord>;
}) {
  const { locale, renderMode, weather, t } = useAppContext();
  const [progressMap, setProgressMap] =
    useState<Record<string, RealmProgressRecord>>(initialProgress);
  const [selectedSlug, setSelectedSlug] = useState<string>(
    () => realms[0]?.slug ?? 'lyceum-courtyard'
  );
  const [railOpen, setRailOpen] = useState(true);
  const [loopOpen, setLoopOpen] = useState(false);
  const [loopExpanded, setLoopExpanded] = useState(false);
  const [selectedHeroId, setSelectedHeroId] = useState<HeroId | null>(null);
  const [cameraResetSeq, setCameraResetSeq] = useState<number>(0);
  const eveningGathering = isEveningGatheringMode(weather);
  const [heroZones, setHeroZones] = useState<Record<HeroId, ArchitectureZone>>(() =>
    Object.fromEntries(MYTHOS_HEROES.map((h) => [h.id, h.zone])) as Record<HeroId, ArchitectureZone>
  );
  const { unlockedBadgeIds, unlockBadge } = useHeroBadges();

  const activeHero = useMemo(
    () => (selectedHeroId ? getHeroById(selectedHeroId) : null),
    [selectedHeroId]
  );

  const handleSelectHero = (heroId: HeroId) => {
    setSelectedHeroId(heroId);
    setLoopOpen(false);
    setRailOpen(false);
    const zone = heroZones[heroId] ?? getHeroById(heroId).zone;
    const matchRealm = realms.find((r) => normalizeZone(r.architecture_zone) === zone);
    if (matchRealm) {
      setSelectedSlug(matchRealm.slug);
    }
  };

  const handleMoveHeroZone = (heroId: HeroId, zone: ArchitectureZone) => {
    setHeroZones((prev) => ({ ...prev, [heroId]: zone }));
    const matchRealm = realms.find((r) => normalizeZone(r.architecture_zone) === zone);
    if (matchRealm) {
      setSelectedSlug(matchRealm.slug);
    }
  };

  const handleResetHeroCamera = () => {
    setSelectedHeroId(null);
    setCameraResetSeq((n) => n + 1);
  };

  const computedRealms = useMemo(
    () => computeRealmUnlockChain(realms, progressMap),
    [realms, progressMap]
  );

  const selectedIndex = Math.max(
    0,
    computedRealms.findIndex((r) => r.realm.slug === selectedSlug)
  );
  const activeRealmState = computedRealms[selectedIndex] ?? computedRealms[0] ?? null;
  const nextRealmId =
    selectedIndex + 1 < computedRealms.length
      ? computedRealms[selectedIndex + 1].realm.id
      : null;

  const handleSelectRealm = (slug: string) => {
    if (slug === selectedSlug) {
      setLoopOpen(true);
    } else {
      setSelectedSlug(slug);
    }
  };

  const handleProgressUpdated = (
    realmId: string,
    masteryScore: number,
    completedSteps: number[],
    unlockedNextId: string | null
  ) => {
    setProgressMap((prev) => {
      const next: Record<string, RealmProgressRecord> = {
        ...prev,
        [realmId]: {
          realmId,
          masteryScore,
          completedSteps,
          isUnlocked: true,
        },
      };
      if (unlockedNextId) {
        const existingNext = prev[unlockedNextId];
        next[unlockedNextId] = {
          realmId: unlockedNextId,
          masteryScore: existingNext?.masteryScore ?? 0,
          completedSteps: existingNext?.completedSteps ?? [],
          isUnlocked: true,
        };
      }
      return next;
    });
  };

  if (computedRealms.length === 0) {
    return (
      <div className="rounded-xl border border-[#2E4161] bg-[#131D2E] p-8 text-center">
        <p className="al-body text-[#C7D4E6]">{t('zones.realmEmpty')}</p>
      </div>
    );
  }

  return (
    <div className="relative flex h-[calc(100vh-112px)] min-h-[540px] w-full overflow-hidden rounded-xl border border-[#2E4161] bg-[#0B1320] shadow-2xl">
      {/* LEFT COLLAPSIBLE SANCTUARY RAIL */}
      <aside
        className={
          railOpen
            ? 'flex w-64 shrink-0 flex-col border-r border-[#24324A] bg-[#131D2E]/95 transition-all'
            : 'flex w-12 shrink-0 flex-col items-center border-r border-[#24324A] bg-[#131D2E]/95 transition-all'
        }
      >
        <div
          className={
            railOpen
              ? 'flex items-center justify-between border-b border-[#24324A] px-3 py-2.5'
              : 'flex w-full items-center justify-center border-b border-[#24324A] py-2.5'
          }
        >
          {railOpen && (
            <span className="al-label font-semibold uppercase tracking-wider text-[#E6C24A]">
              {t('realm3d.sanctuariesTitle')}
            </span>
          )}
          <button
            type="button"
            onClick={() => setRailOpen((v) => !v)}
            title={railOpen ? t('realm3d.collapseRail') : t('realm3d.expandRail')}
            aria-label={railOpen ? t('realm3d.collapseRail') : t('realm3d.expandRail')}
            className="rounded-md p-1 text-[#B8C7DC] transition hover:bg-[#24324A] hover:text-[#E6C24A]"
          >
            {railOpen ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </button>
        </div>

        <div className="al-scrollbar flex-1 space-y-2 overflow-y-auto p-2">
          {computedRealms.map((item, idx) => {
            const isSelected = activeRealmState?.realm.slug === item.realm.slug;
            if (!railOpen) {
              return (
                <button
                  key={item.realm.id}
                  type="button"
                  onClick={() => handleSelectRealm(item.realm.slug)}
                  title={locale === 'vi' ? item.realm.mythos_title_vi : item.realm.mythos_title_en}
                  className={
                    isSelected
                      ? 'mx-auto flex h-8 w-8 items-center justify-center rounded-lg border border-[#F3D35E] bg-[#E6C24A] text-xs font-bold text-[#0B1320]'
                      : 'mx-auto flex h-8 w-8 items-center justify-center rounded-lg border border-[#2E4161] bg-[#0B1320] text-xs font-semibold text-[#F1ECE1] hover:border-[#E6C24A]'
                  }
                >
                  {idx + 1}
                </button>
              );
            }

            return (
              <button
                key={item.realm.id}
                type="button"
                onClick={() => handleSelectRealm(item.realm.slug)}
                className={
                  isSelected
                    ? 'w-full rounded-lg border border-[#E6C24A] bg-[#0B1320] p-2.5 text-left transition'
                    : 'w-full rounded-lg border border-[#24324A] bg-[#0B1320]/60 p-2.5 text-left transition hover:border-[#E6C24A]/60'
                }
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="al-label text-[11px] uppercase tracking-wider text-[#38A3C7]">
                    {item.zone}
                  </span>
                  {item.isMastered ? (
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  ) : item.isUnlocked ? (
                    <Compass className="h-3.5 w-3.5 text-[#E6C24A]" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 text-slate-400" />
                  )}
                </div>
                <div className="mt-1 line-clamp-2 text-[13px] font-medium leading-snug text-[#F1ECE1]">
                  {locale === 'vi' ? item.realm.mythos_title_vi : item.realm.mythos_title_en}
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#131D2E]">
                    <div
                      className="h-full rounded-full bg-[#E6C24A] transition-all"
                      style={{ width: `${item.masteryScore}%` }}
                    />
                  </div>
                  <span className="al-label text-[11px] font-semibold text-[#E6C24A]">
                    {item.masteryScore}%
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Compact Demo/Live status footer */}
        <div className="border-t border-[#24324A] p-2 text-center">
          {railOpen ? (
            <span
              title={isGuest ? t('zones.realmDemoNotice') : t('zones.realmRealNotice')}
              className="al-label block truncate rounded-md border border-[#24324A] bg-[#0B1320] px-2 py-1 text-[11px] text-[#E6C24A]"
            >
              {isGuest ? t('realm3d.demoPill') : t('realm3d.livePill')}
            </span>
          ) : (
            <span
              title={isGuest ? t('zones.realmDemoNotice') : t('zones.realmRealNotice')}
              className="mx-auto block h-2.5 w-2.5 rounded-full bg-[#E6C24A]"
            />
          )}
        </div>
      </aside>

      {/* CENTER EXPANSIVE 3D / 2D STAGE */}
      {!(loopOpen && loopExpanded) && (
        <div className="relative flex-1 min-w-0 h-full">
          {renderMode === '3d' ? (
            <AureliaWorld3D
              realms={computedRealms}
              selectedSlug={activeRealmState?.realm.slug ?? ''}
              weather={weather}
              onSelectRealm={handleSelectRealm}
              selectedHeroId={selectedHeroId}
              unlockedBadgeIds={unlockedBadgeIds}
              onSelectHero={handleSelectHero}
              cameraResetSeq={cameraResetSeq}
              heroZones={
                eveningGathering
                  ? (Object.fromEntries(
                      MYTHOS_HEROES.map((h, idx) => [
                        h.id,
                        h.id === selectedHeroId ? (heroZones[h.id] ?? h.zone) : (idx % 2 === 0 ? 'atlantis' : 'lyceum'),
                      ])
                    ) as Record<HeroId, ArchitectureZone>)
                  : heroZones
              }
            />
          ) : (
            <AureliaMap2D
              realms={computedRealms}
              selectedSlug={activeRealmState?.realm.slug ?? ''}
              weather={weather}
              onSelectRealm={handleSelectRealm}
            />
          )}

          {/* Step 15: Clean Dropdown HUD (no duplicate bar) + Compact Mini-Sim + Slim Right Drawer */}
          {eveningGathering && (
            <div className="pointer-events-none absolute top-14 right-4 z-20 rounded-full border border-purple-400/45 bg-[#1E1035]/90 px-3 py-1 text-[11px] font-medium text-purple-200 shadow-lg backdrop-blur-md">
              Buổi tối ngắm sao · Các Agent tụ họp giao lưu Toán Vui (6 vùng đất)
            </div>
          )}
          <div className="pointer-events-auto absolute top-14 left-3 z-30 flex flex-wrap items-center gap-1.5">
            <span className="rounded-lg border border-[#24324A] bg-[#0B1320]/90 px-2.5 py-1.5 text-[11px] font-medium text-[#E6C24A] backdrop-blur-md">
              {SIX_REALM_ZONES.length} vùng đất (5 phân môn + Toán Vui)
            </span>
            <HeroDropdownHud
              selectedHeroId={selectedHeroId}
              unlockedBadgeIds={unlockedBadgeIds}
              heroZones={heroZones}
              onSelectHero={handleSelectHero}
              onMoveHeroZone={handleMoveHeroZone}
              onResetCamera={handleResetHeroCamera}
            />
          </div>
          {activeHero && (
            <div className="pointer-events-auto absolute bottom-12 left-3 z-20">
              <HeroSimulationCard key={activeHero.id} hero={activeHero} />
            </div>
          )}
          {activeHero && (
            <div className="pointer-events-auto absolute top-0 right-0 bottom-0 z-30 w-[370px] max-w-[92vw]">
              <HeroStoryPanel
                hero={activeHero}
                unlockedBadgeIds={unlockedBadgeIds}
                onUnlockBadge={unlockBadge}
                onClose={() => setSelectedHeroId(null)}
              />
            </div>
          )}

          {/* Minimal Floating Top HUD inside Stage (Zero clutter) */}
          {activeRealmState && (
            <div className="pointer-events-none absolute top-3 right-3 left-3 flex flex-wrap items-center justify-between gap-2">
              <div className="pointer-events-auto flex items-center gap-2.5 rounded-lg border border-[#2E4161] bg-[#0B1320]/85 px-3 py-1.5 backdrop-blur">
                <Sparkles className="h-4 w-4 shrink-0 text-[#E6C24A]" />
                <span className="text-[13px] font-semibold text-[#F1ECE1]">
                  {locale === 'vi'
                    ? activeRealmState.realm.mythos_title_vi
                    : activeRealmState.realm.mythos_title_en}
                </span>
                <span className="al-label rounded bg-[#131D2E] px-2 py-0.5 font-semibold text-[#E6C24A]">
                  {activeRealmState.masteryScore}%
                </span>
              </div>

              {!loopOpen && (
                <button
                  type="button"
                  onClick={() => setLoopOpen(true)}
                  className="pointer-events-auto al-label inline-flex items-center gap-1.5 rounded-lg border border-[#F3D35E] bg-[#E6C24A] px-3.5 py-1.5 font-bold text-[#0B1320] shadow-lg transition hover:bg-[#F3D35E]"
                >
                  <PanelRightOpen className="h-4 w-4" />
                  {t('realm3d.openLoopBtn')}
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* RIGHT DOCKABLE / EXPANDABLE 4-STEP MASTERY LOOP DRAWER */}
      {loopOpen && activeRealmState && (
        <section
          className={
            loopExpanded
              ? 'flex flex-1 min-w-0 flex-col bg-[#0B1320]'
              : 'flex w-full max-w-[600px] shrink-0 flex-col border-l border-[#2E4161] bg-[#0B1320] lg:w-[46%]'
          }
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#24324A] bg-[#131D2E] px-4 py-2.5">
            <span className="al-label font-semibold text-[#E6C24A] truncate">
              {t('realm3d.loopTitle')} ·{' '}
              {locale === 'vi'
                ? activeRealmState.realm.mythos_title_vi
                : activeRealmState.realm.mythos_title_en}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setLoopExpanded((v) => !v)}
                title={loopExpanded ? t('realm3d.splitDrawer') : t('realm3d.expandDrawer')}
                className="rounded-md p-1 text-[#B8C7DC] hover:bg-[#24324A] hover:text-[#E6C24A]"
              >
                {loopExpanded ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoopOpen(false);
                  setLoopExpanded(false);
                }}
                title={t('realm3d.closeLoopBtn')}
                aria-label={t('realm3d.closeLoopBtn')}
                className="rounded-md p-1 text-[#B8C7DC] hover:bg-[#24324A] hover:text-[#F1ECE1]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="al-scrollbar flex-1 overflow-y-auto p-4">
            <SanctuaryLoopPanel
              key={activeRealmState.realm.id}
              realmState={activeRealmState}
              nextRealmId={nextRealmId}
              isGuest={isGuest}
              onProgressUpdated={handleProgressUpdated}
            />
          </div>
        </section>
      )}
    </div>
  );
}
