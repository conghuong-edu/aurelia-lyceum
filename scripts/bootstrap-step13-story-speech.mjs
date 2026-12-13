import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function writeFile(relPath, content) {
    const fullPath = path.join(ROOT, relPath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content.replace(/\r\n/g, '\n'), 'utf8');
    console.log('[WRITE]', relPath);
}

// ============================================================================
// 1. PURE VOICE SELECTOR & HERO BADGE STORAGE (0 VND, TESTABLE IN VITEST)
// ============================================================================
writeFile(
    'src/modules/realm-engine/story-speech-utils.ts',
    `export interface VoiceDescriptor {
  name: string;
  lang: string;
  localService?: boolean;
  default?: boolean;
}

export const HERO_BADGES_STORAGE_KEY = 'aurelia_lyceum_hero_badges_v1';
export const SPEECH_RATES = [0.85, 1, 1.15, 1.3] as const;
export type SpeechRate = (typeof SPEECH_RATES)[number];

export function getTargetSpeechLang(locale: 'vi' | 'en'): string {
  return locale === 'vi' ? 'vi-VN' : 'en-US';
}

export function selectBestSpeechVoice<T extends VoiceDescriptor>(
  voices: readonly T[],
  locale: 'vi' | 'en'
): T | null {
  if (voices.length === 0) return null;
  const targetFull = getTargetSpeechLang(locale).toLowerCase();
  const targetPrefix = locale.toLowerCase();

  const exactLocal = voices.find(
    (v) => v.lang.toLowerCase() === targetFull && v.localService === true
  );
  if (exactLocal) return exactLocal;

  const exactAny = voices.find((v) => v.lang.toLowerCase() === targetFull);
  if (exactAny) return exactAny;

  const prefixLocal = voices.find(
    (v) => v.lang.toLowerCase().startsWith(targetPrefix) && v.localService === true
  );
  if (prefixLocal) return prefixLocal;

  const prefixAny = voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix));
  if (prefixAny) return prefixAny;

  return voices.find((v) => v.default) ?? voices[0] ?? null;
}

export function parseStoredBadgeIds(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const unique = new Set<string>();
    for (const item of parsed) {
      if (typeof item === 'string' && item.trim().length > 0) {
        unique.add(item.trim());
      }
    }
    return Array.from(unique).sort();
  } catch {
    return [];
  }
}

export function mergeBadgeId(existing: readonly string[], badgeId: string): string[] {
  const clean = badgeId.trim();
  if (!clean) return Array.from(new Set(existing)).sort();
  const set = new Set(existing);
  set.add(clean);
  return Array.from(set).sort();
}
`
);

// Export from realm-engine/index.ts (idempotent)
const realmIndexPath = path.join(ROOT, 'src/modules/realm-engine/index.ts');
if (fs.existsSync(realmIndexPath)) {
    let idxSrc = fs.readFileSync(realmIndexPath, 'utf8');
    if (!idxSrc.includes('./story-speech-utils')) {
        idxSrc = idxSrc.trimEnd() + "\nexport * from './story-speech-utils';\n";
        fs.writeFileSync(realmIndexPath, idxSrc, 'utf8');
        console.log('[PATCH] src/modules/realm-engine/index.ts');
    }
}

// ============================================================================
// 2. HOOK: SRC/HOOKS/USEWEBSPEECHNARRATION.TS (ZERO-COST BROWSER TTS)
// ============================================================================
writeFile(
    'src/hooks/useWebSpeechNarration.ts',
    `'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import {
  getTargetSpeechLang,
  selectBestSpeechVoice,
  type SpeechRate,
} from '@/modules/realm-engine';

export type NarrationStatus = 'idle' | 'speaking' | 'paused';

const subscribeNoop = () => () => {};

function getSpeechSupportedClient(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

function getSpeechSupportedServer(): boolean {
  return false;
}

export function useWebSpeechNarration() {
  const supported = useSyncExternalStore(
    subscribeNoop,
    getSpeechSupportedClient,
    getSpeechSupportedServer
  );
  const [status, setStatus] = useState<NarrationStatus>('idle');
  const [rate, setRate] = useState<SpeechRate>(1);

  const stop = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setStatus('idle');
  }, []);

  const pause = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
      setStatus('paused');
    }
  }, []);

  const resume = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setStatus('speaking');
    }
  }, []);

  const speak = useCallback(
    (text: string, locale: 'vi' | 'en', customRate?: SpeechRate) => {
      if (!supported || !text.trim()) return;
      const synth = window.speechSynthesis;
      synth.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = getTargetSpeechLang(locale);
      utterance.rate = customRate ?? rate;
      utterance.pitch = 1;

      const voices = synth.getVoices();
      const matched = selectBestSpeechVoice(voices, locale);
      if (matched) {
        utterance.voice = matched;
      }

      utterance.onstart = () => setStatus('speaking');
      utterance.onpause = () => setStatus('paused');
      utterance.onresume = () => setStatus('speaking');
      utterance.onend = () => setStatus('idle');
      utterance.onerror = () => setStatus('idle');

      setStatus('speaking');
      synth.speak(utterance);
    },
    [supported, rate]
  );

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return {
    supported,
    status,
    rate,
    setRate,
    speak,
    pause,
    resume,
    stop,
  };
}
`
);

// ============================================================================
// 3. HOOK: SRC/HOOKS/USEHEROBADGES.TS (HYDRATION-SAFE LOCAL STORAGE STORE)
// ============================================================================
writeFile(
    'src/hooks/useHeroBadges.ts',
    `'use client';

import { useCallback, useSyncExternalStore } from 'react';
import {
  HERO_BADGES_STORAGE_KEY,
  mergeBadgeId,
  parseStoredBadgeIds,
} from '@/modules/realm-engine';

const BADGE_EVENT = 'aurelia-hero-badges-updated';
const EMPTY_BADGES: string[] = [];

let cachedRaw: string | null = null;
let cachedList: string[] = EMPTY_BADGES;

function subscribeBadges(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener('storage', handler);
  window.addEventListener(BADGE_EVENT, handler);
  return () => {
    window.removeEventListener('storage', handler);
    window.removeEventListener(BADGE_EVENT, handler);
  };
}

function getBadgesClientSnapshot(): string[] {
  if (typeof window === 'undefined') return EMPTY_BADGES;
  try {
    const raw = window.localStorage.getItem(HERO_BADGES_STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedList = parseStoredBadgeIds(raw);
    }
    return cachedList;
  } catch {
    return EMPTY_BADGES;
  }
}

function getBadgesServerSnapshot(): string[] {
  return EMPTY_BADGES;
}

export function useHeroBadges() {
  const unlockedBadgeIds = useSyncExternalStore(
    subscribeBadges,
    getBadgesClientSnapshot,
    getBadgesServerSnapshot
  );

  const unlockBadge = useCallback((badgeId: string) => {
    if (typeof window === 'undefined') return;
    try {
      const current = parseStoredBadgeIds(window.localStorage.getItem(HERO_BADGES_STORAGE_KEY));
      const next = mergeBadgeId(current, badgeId);
      const serialized = JSON.stringify(next);
      window.localStorage.setItem(HERO_BADGES_STORAGE_KEY, serialized);
      cachedRaw = serialized;
      cachedList = next;
      window.dispatchEvent(new Event(BADGE_EVENT));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, []);

  return { unlockedBadgeIds, unlockBadge };
}
`
);

// ============================================================================
// 4. COMPONENT: SRC/COMPONENTS/REALM/HEROSTORYPANEL.TSX (3-CHAPTER CHRONICLE)
// ============================================================================
writeFile(
    'src/components/realm/HeroStoryPanel.tsx',
    `'use client';

import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  Pause,
  Play,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import {
  MYTHOS_HEROES,
  SPEECH_RATES,
  buildHeroNarrationScript,
  evaluateHeroTrial,
  type HeroId,
  type MythosHeroProfile,
  type SpeechRate,
} from '@/modules/realm-engine';
import { MathLatexView } from '@/components/math/MathLatexView';
import { useWebSpeechNarration } from '@/hooks/useWebSpeechNarration';

interface HeroStoryPanelProps {
  hero: MythosHeroProfile;
  unlockedBadgeIds: string[];
  onUnlockBadge: (badgeId: string) => void;
  onSelectHero: (heroId: HeroId) => void;
  onResetCamera: () => void;
  onClose: () => void;
}

function HeroStoryPanelBody({
  hero,
  unlockedBadgeIds,
  onUnlockBadge,
  onSelectHero,
  onResetCamera,
  onClose,
}: HeroStoryPanelProps) {
  const { locale, t } = useAppContext();
  const [chapterIndex, setChapterIndex] = useState<1 | 2 | 3>(1);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [trialResult, setTrialResult] = useState<'idle' | 'passed' | 'wrong'>('idle');

  const { supported, status, rate, setRate, speak, pause, resume, stop } =
    useWebSpeechNarration();

  const isUnlocked = unlockedBadgeIds.includes(hero.badgeId);
  const activeChapter = useMemo(
    () => hero.chapters.find((c) => c.index === chapterIndex) ?? hero.chapters[0],
    [hero.chapters, chapterIndex]
  );

  const handleSwitchChapter = (nextIdx: 1 | 2 | 3) => {
    stop();
    setChapterIndex(nextIdx);
  };

  const handleSwitchHero = (nextId: HeroId) => {
    stop();
    onSelectHero(nextId);
  };

  const handleClose = () => {
    stop();
    onClose();
  };

  const handleListen = () => {
    const script = buildHeroNarrationScript(hero, chapterIndex, locale);
    speak(script, locale, rate);
  };

  const handleChangeRate = (nextRate: SpeechRate) => {
    setRate(nextRate);
    if (status === 'speaking') {
      const script = buildHeroNarrationScript(hero, chapterIndex, locale);
      speak(script, locale, nextRate);
    }
  };

  const handleSubmitTrial = () => {
    if (selectedOption === null) return;
    const evaluation = evaluateHeroTrial(hero.id, selectedOption);
    if (evaluation.passed) {
      setTrialResult('passed');
      onUnlockBadge(evaluation.badgeId);
    } else {
      setTrialResult('wrong');
    }
  };

  const heroName = locale === 'vi' ? hero.nameVi : hero.nameEn;
  const heroEpithet = locale === 'vi' ? hero.epithetVi : hero.epithetEn;
  const heroEra = locale === 'vi' ? hero.eraLabelVi : hero.eraLabelEn;
  const badgeTitle = locale === 'vi' ? hero.badgeTitleVi : hero.badgeTitleEn;
  const chapterTitle = locale === 'vi' ? activeChapter.titleVi : activeChapter.titleEn;
  const chapterBody = locale === 'vi' ? activeChapter.bodyVi : activeChapter.bodyEn;
  const trialPrompt = locale === 'vi' ? hero.trial.promptVi : hero.trial.promptEn;
  const trialOptions = locale === 'vi' ? hero.trial.optionsVi : hero.trial.optionsEn;
  const trialExplain = locale === 'vi' ? hero.trial.explanationVi : hero.trial.explanationEn;

  return (
    <aside className="flex max-h-[82vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[#E6C24A]/45 bg-[#131D2E]/96 text-[#F1ECE1] shadow-2xl backdrop-blur-md">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-[#24324A] bg-[#0B1320]/90 px-4 py-3.5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: hero.accentColor }}
            />
            <h2 className="text-base font-bold text-[#E6C24A]">{heroName}</h2>
            <span className="rounded bg-[#131D2E] px-2 py-0.5 text-[11px] text-[#94A3B8]">
              {heroEra}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-[#F1ECE1]/85">{heroEpithet}</p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              stop();
              onResetCamera();
            }}
            title={t('mythosHeroes.resetCameraBtn')}
            className="inline-flex items-center gap-1 rounded-lg border border-[#24324A] bg-[#131D2E] px-2.5 py-1.5 text-[11px] font-medium text-[#E6C24A] transition hover:border-[#E6C24A]"
          >
            <Compass className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t('mythosHeroes.resetCameraBtn')}</span>
          </button>
          <button
            type="button"
            onClick={handleClose}
            aria-label={t('mythosHeroes.closeStoryBtn')}
            className="rounded-lg border border-[#24324A] bg-[#131D2E] p-1.5 text-[#F1ECE1]/80 transition hover:border-[#E6C24A] hover:text-[#E6C24A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Quick switcher across 6 heroes */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[#24324A] bg-[#0B1320]/55 px-4 py-2">
        {MYTHOS_HEROES.map((item) => {
          const active = item.id === hero.id;
          const earned = unlockedBadgeIds.includes(item.badgeId);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSwitchHero(item.id)}
              className={
                'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ' +
                (active
                  ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                  : 'border-[#24324A] bg-[#131D2E] text-[#F1ECE1]/85 hover:border-[#E6C24A]/60')
              }
            >
              <span>{locale === 'vi' ? item.nameVi : item.nameEn}</span>
              {earned && (
                <CheckCircle2
                  className={active ? 'h-3 w-3 text-[#0B1320]' : 'h-3 w-3 text-emerald-400'}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* 3-Chapter Tabs */}
      <div className="grid grid-cols-3 gap-1.5 border-b border-[#24324A] bg-[#131D2E] px-4 py-2.5">
        {(
          [
            { idx: 1 as const, label: t('mythosHeroes.chapter1Tab') },
            { idx: 2 as const, label: t('mythosHeroes.chapter2Tab') },
            { idx: 3 as const, label: t('mythosHeroes.chapter3Tab') },
          ] as const
        ).map((tab) => (
          <button
            key={tab.idx}
            type="button"
            onClick={() => handleSwitchChapter(tab.idx)}
            className={
              'rounded-lg px-2 py-1.5 text-xs font-semibold transition ' +
              (chapterIndex === tab.idx
                ? 'bg-[#E6C24A] text-[#0B1320]'
                : 'border border-[#24324A] bg-[#0B1320]/70 text-[#F1ECE1]/80 hover:border-[#E6C24A]/50')
            }
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Web Speech API 0 VND Narration Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#24324A] bg-[#0B1320]/70 px-4 py-2">
        {supported ? (
          <>
            <div className="flex items-center gap-1.5">
              {status === 'idle' && (
                <button
                  type="button"
                  onClick={handleListen}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#E6C24A] px-2.5 py-1 text-xs font-semibold text-[#0B1320] hover:opacity-90"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>{t('mythosHeroes.listenBtn')}</span>
                </button>
              )}
              {status === 'speaking' && (
                <button
                  type="button"
                  onClick={pause}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#E6C24A] bg-[#131D2E] px-2.5 py-1 text-xs font-semibold text-[#E6C24A]"
                >
                  <Pause className="h-3.5 w-3.5" />
                  <span>{t('mythosHeroes.pauseBtn')}</span>
                </button>
              )}
              {status === 'paused' && (
                <button
                  type="button"
                  onClick={resume}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#E6C24A] px-2.5 py-1 text-xs font-semibold text-[#0B1320]"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>{t('mythosHeroes.resumeBtn')}</span>
                </button>
              )}
              {status !== 'idle' && (
                <button
                  type="button"
                  onClick={stop}
                  className="inline-flex items-center gap-1 rounded-md border border-[#24324A] bg-[#131D2E] px-2 py-1 text-xs text-[#F1ECE1]/85 hover:border-rose-400 hover:text-rose-300"
                >
                  <Square className="h-3 w-3" />
                  <span>{t('mythosHeroes.stopBtn')}</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-1 text-[11px] text-[#94A3B8]">
              <span>{t('mythosHeroes.speedLabel')}:</span>
              {SPEECH_RATES.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => handleChangeRate(sp)}
                  className={
                    'rounded px-1.5 py-0.5 font-mono transition ' +
                    (rate === sp
                      ? 'bg-[#E6C24A]/20 font-semibold text-[#E6C24A]'
                      : 'text-[#94A3B8] hover:text-[#F1ECE1]')
                  }
                >
                  {sp}x
                </button>
              ))}
            </div>
          </>
        ) : (
          <p className="text-[11px] text-[#94A3B8]">{t('mythosHeroes.speechUnsupported')}</p>
        )}
      </div>

      {/* Chapter Content */}
      <div className="al-scrollbar flex-1 space-y-3 overflow-y-auto px-4 py-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[#E6C24A]">
            <BookOpen className="h-4 w-4 shrink-0" />
            <span>{chapterTitle}</span>
          </h3>
          <span
            className={
              'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ' +
              (isUnlocked
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'bg-[#0B1320] text-[#94A3B8]')
            }
          >
            <Award className="h-3 w-3" />
            <span>{isUnlocked ? t('mythosHeroes.badgeUnlocked') : badgeTitle}</span>
          </span>
        </div>

        <div className="rounded-xl border border-[#24324A] bg-[#0B1320]/70 p-3.5 text-sm leading-relaxed text-[#F1ECE1]/95">
          <MathLatexView content={chapterBody} compact />
        </div>

        {activeChapter.formulaTex && (
          <div className="rounded-xl border border-[#E6C24A]/40 bg-[#0B1320] px-3.5 py-2.5">
            <MathLatexView content={activeChapter.formulaTex} compact />
          </div>
        )}

        {/* Interactive Chapter 3 Badge Trial */}
        {chapterIndex === 3 && (
          <div className="space-y-3 rounded-xl border border-[#24324A] bg-[#0B1320]/85 p-3.5">
            <div className="text-sm font-medium text-[#F1ECE1]">
              <MathLatexView content={trialPrompt} compact />
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {trialOptions.map((opt, idx) => {
                const picked = selectedOption === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSelectedOption(idx);
                      if (trialResult !== 'idle') setTrialResult('idle');
                    }}
                    className={
                      'rounded-lg border px-3 py-2 text-left text-sm transition ' +
                      (picked
                        ? 'border-[#E6C24A] bg-[#E6C24A]/15 text-[#F1ECE1]'
                        : 'border-[#24324A] bg-[#131D2E] text-[#F1ECE1]/90 hover:border-[#E6C24A]/60')
                    }
                  >
                    <span className="mr-1.5 font-bold text-[#E6C24A]">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    <span className="inline-block align-middle">
                      <MathLatexView content={opt} compact richMode={false} />
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={selectedOption === null}
              onClick={handleSubmitTrial}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#E6C24A] px-4 py-2 text-xs font-bold text-[#0B1320] transition hover:opacity-90 disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              <span>{t('mythosHeroes.submitTrialBtn')}</span>
            </button>

            {trialResult === 'wrong' && (
              <p className="rounded-lg border border-rose-500/40 bg-rose-950/35 px-3 py-2 text-xs text-rose-200">
                {t('mythosHeroes.trialWrong')}
              </p>
            )}

            {(trialResult === 'passed' || isUnlocked) && (
              <div className="space-y-1.5 rounded-lg border border-emerald-400/50 bg-emerald-950/35 px-3 py-2.5 text-xs text-emerald-200">
                <div className="flex items-center gap-1.5 font-semibold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    {trialResult === 'passed' ? t('mythosHeroes.trialPassed') : badgeTitle}
                  </span>
                </div>
                <MathLatexView content={trialExplain} compact richMode={false} />
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}

export function HeroStoryPanel(props: HeroStoryPanelProps) {
  return <HeroStoryPanelBody key={props.hero.id} {...props} />;
}
`
);

// ============================================================================
// 5. COMPONENT: SRC/COMPONENTS/REALM/HEROROSTERBAR.TSX (6-HERO DOCK + BADGE KPI)
// ============================================================================
writeFile(
    'src/components/realm/HeroRosterBar.tsx',
    `'use client';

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
`
);

// ============================================================================
// 6. VITEST SUITE FOR STEP 13 (VOICE SELECTION + BADGE PERSISTENCE)
// ============================================================================
writeFile(
    'tests/realm-engine/story-speech.test.ts',
    `import { describe, expect, it } from 'vitest';
import {
  getTargetSpeechLang,
  mergeBadgeId,
  parseStoredBadgeIds,
  selectBestSpeechVoice,
} from '@/modules/realm-engine';

describe('Step 13 — Web Speech API Utils & Hero Badge Storage', () => {
  it('selects the closest local voice for vi and en locales with graceful fallback', () => {
    const voices = [
      { name: 'Remote EN', lang: 'en-US', localService: false },
      { name: 'Local EN', lang: 'en-US', localService: true },
      { name: 'Google Vietnamese', lang: 'vi-VN', localService: false },
      { name: 'Microsoft An', lang: 'vi-VN', localService: true },
      { name: 'French', lang: 'fr-FR', localService: true, default: true },
    ];

    expect(getTargetSpeechLang('vi')).toBe('vi-VN');
    expect(getTargetSpeechLang('en')).toBe('en-US');
    expect(selectBestSpeechVoice(voices, 'vi')?.name).toBe('Microsoft An');
    expect(selectBestSpeechVoice(voices, 'en')?.name).toBe('Local EN');

    // Fallback when target language is missing
    const onlyFr = [{ name: 'French', lang: 'fr-FR', localService: true, default: true }];
    expect(selectBestSpeechVoice(onlyFr, 'vi')?.name).toBe('French');
    expect(selectBestSpeechVoice([], 'vi')).toBeNull();
  });

  it('parses, deduplicates, and merges persisted badge IDs safely', () => {
    expect(parseStoredBadgeIds(null)).toEqual([]);
    expect(parseStoredBadgeIds('{corrupt-json')).toEqual([]);
    expect(
      parseStoredBadgeIds('["badge_b", "badge_a", "badge_a", 123, ""]')
    ).toEqual(['badge_a', 'badge_b']);

    const merged = mergeBadgeId(['badge_a'], 'badge_c');
    expect(merged).toEqual(['badge_a', 'badge_c']);
    expect(mergeBadgeId(merged, 'badge_a')).toEqual(['badge_a', 'badge_c']);
  });
});
`
);

console.log('\n=== HOAN TAT BOOTSTRAP STEP 13 (WEB SPEECH 0D & 3-CHAPTER STORY PANEL) ===');