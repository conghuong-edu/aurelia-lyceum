import fs from 'node:fs';
import path from 'node:path';

function writeUtf8(relPath, content) {
    const abs = path.resolve(relPath);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, 'utf8');
    console.log('[SYNC] ' + relPath);
}

// 1. Lop ket noi Supabase SSR (Buoc 2)
writeUtf8(
    'src/lib/supabase/client.ts',
    `import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
`
);

writeUtf8(
    'src/lib/supabase/server.ts',
    `import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Bo qua khi goi tu Server Component; middleware se lam moi phien.
          }
        },
      },
    }
  );
}
`
);

// 2. Context Song ngu VN/EN + 3D/2D + 5 Thoi tiet co dai (Buoc 3)
writeUtf8(
    'src/i18n/AppProviders.tsx',
    `'use client';

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import vi from './dictionaries/vi.json';
import en from './dictionaries/en.json';

export type Locale = 'vi' | 'en';
export type RenderMode = '3d' | '2d';
export type WeatherMode =
  | 'mediterranean_dawn'
  | 'golden_antiquity'
  | 'aegean_dusk'
  | 'philosopher_night'
  | 'temple_mist';

export const WEATHER_MODES: WeatherMode[] = [
  'mediterranean_dawn',
  'golden_antiquity',
  'aegean_dusk',
  'philosopher_night',
  'temple_mist',
];

const dictionaries: Record<Locale, Record<string, Record<string, string>>> = { vi, en };

interface AppContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  toggleLocale: () => void;
  renderMode: RenderMode;
  setRenderMode: (m: RenderMode) => void;
  toggleRenderMode: () => void;
  weather: WeatherMode;
  setWeather: (w: WeatherMode) => void;
  cycleWeather: () => void;
  t: (pathKey: string) => string;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('vi');
  const [renderMode, setRenderModeState] = useState<RenderMode>('3d');
  const [weather, setWeatherState] = useState<WeatherMode>('aegean_dusk');

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    if (typeof window !== 'undefined') window.localStorage.setItem('al_locale', l);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => {
      const next: Locale = prev === 'vi' ? 'en' : 'vi';
      if (typeof window !== 'undefined') window.localStorage.setItem('al_locale', next);
      return next;
    });
  }, []);

  const setRenderMode = useCallback((m: RenderMode) => {
    setRenderModeState(m);
    if (typeof window !== 'undefined') window.localStorage.setItem('al_render', m);
  }, []);

  const toggleRenderMode = useCallback(() => {
    setRenderModeState((prev) => {
      const next: RenderMode = prev === '3d' ? '2d' : '3d';
      if (typeof window !== 'undefined') window.localStorage.setItem('al_render', next);
      return next;
    });
  }, []);

  const setWeather = useCallback((w: WeatherMode) => {
    setWeatherState(w);
    if (typeof window !== 'undefined') window.localStorage.setItem('al_weather', w);
  }, []);

  const cycleWeather = useCallback(() => {
    setWeatherState((prev) => {
      const idx = WEATHER_MODES.indexOf(prev);
      const next = WEATHER_MODES[(idx + 1) % WEATHER_MODES.length];
      if (typeof window !== 'undefined') window.localStorage.setItem('al_weather', next);
      return next;
    });
  }, []);

  const t = useCallback(
    (pathKey: string): string => {
      const [domain, key] = pathKey.split('.');
      return dictionaries[locale]?.[domain]?.[key] ?? pathKey;
    },
    [locale]
  );

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      toggleLocale,
      renderMode,
      setRenderMode,
      toggleRenderMode,
      weather,
      setWeather,
      cycleWeather,
      t,
    }),
    [locale, setLocale, toggleLocale, renderMode, setRenderMode, toggleRenderMode, weather, setWeather, cycleWeather, t]
  );

  return (
    <AppContext.Provider value={value}>
      <div data-weather={weather} className="min-h-screen bg-[#0B1320] text-[#F1ECE1] transition-colors duration-500">
        {children}
      </div>
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used inside AppProviders');
  return ctx;
}
`
);

// 3. Design System Aurelia Lyceum (Tailwind v4 + Thang chu cung)
writeUtf8(
    'src/app/globals.css',
    `@import "tailwindcss";

@theme {
  --color-mediterranean-night: #0B1320;
  --color-dark-marble: #131D2E;
  --color-carved-stone: #24324A;
  --color-ancient-gold: #D4AF37;
  --color-aegean-blue: #1E6F8C;
  --color-antique-ivory: #F1ECE1;
}

:root {
  color-scheme: dark;
}

body {
  background-color: #0B1320;
  color: #F1ECE1;
  font-size: 15px;
  line-height: 1.6;
}

.al-heading {
  font-size: clamp(20px, 2vw, 24px);
  font-weight: 600;
  letter-spacing: 0.01em;
  color: #F1ECE1;
}

.al-body {
  font-size: 15px;
  line-height: 1.65;
  color: #F1ECE1;
}

.al-label {
  font-size: 12.5px;
  line-height: 1.4;
  color: #9FB0C8;
}

.al-scrollbar::-webkit-scrollbar {
  height: 8px;
  width: 8px;
}
.al-scrollbar::-webkit-scrollbar-track {
  background: #0B1320;
}
.al-scrollbar::-webkit-scrollbar-thumb {
  background: #24324A;
  border-radius: 4px;
}
.al-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #D4AF37;
}
`
);

// 4. Cac tieu tiet UI bat buoc (khong ghi de MythosTopBar / MythosFooter / layout.tsx cua Buoc 4)
writeUtf8(
    'src/components/ui/BackToTopButton.tsx',
    `'use client';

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
      className="fixed right-5 bottom-20 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AF37]/60 bg-[#131D2E]/95 text-[#D4AF37] shadow-lg transition hover:bg-[#D4AF37] hover:text-[#0B1320]"
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
}
`
);

writeUtf8(
    'src/components/ui/IcedCoffeeSupportWidget.tsx',
    `'use client';

import { useState } from 'react';
import { Coffee, X } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';

export function IcedCoffeeSupportWidget() {
  const { t } = useAppContext();
  const [open, setOpen] = useState(false);

  const bankId = process.env.NEXT_PUBLIC_COFFEE_BANK_ID || 'MB';
  const accountNo = process.env.NEXT_PUBLIC_COFFEE_ACCOUNT_NO || '';
  const accountName = process.env.NEXT_PUBLIC_COFFEE_ACCOUNT_NAME || '';
  const amount = process.env.NEXT_PUBLIC_COFFEE_DEFAULT_AMOUNT || '25000';

  const qrUrl = accountNo
    ? \`https://img.vietqr.io/image/\${encodeURIComponent(bankId)}-\${encodeURIComponent(accountNo)}-compact2.png?amount=\${encodeURIComponent(amount)}&addInfo=Ung%20ho%20Aurelia%20Lyceum&accountName=\${encodeURIComponent(accountName)}\`
    : '';

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t('ui.coffeeTitle')}
        title={t('ui.coffeeTitle')}
        className="fixed right-5 bottom-5 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-[#D4AF37] bg-[#131D2E] text-[#D4AF37] shadow-lg transition hover:scale-105 hover:bg-[#D4AF37] hover:text-[#0B1320]"
      >
        <Coffee className="h-5 w-5" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-xl border border-[#24324A] bg-[#131D2E] p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="al-heading text-[#D4AF37]">{t('ui.coffeeTitle')}</h2>
                <p className="al-label mt-1">{t('ui.coffeeSubtitle')}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t('ui.close')}
                className="rounded-md p-1 text-[#9FB0C8] hover:bg-[#24324A] hover:text-[#F1ECE1]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 rounded-lg border border-[#24324A] bg-[#0B1320] p-4 text-center">
              {qrUrl ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={qrUrl}
                    alt={t('ui.coffeeTitle')}
                    className="mx-auto h-56 w-56 rounded-lg bg-white p-2 object-contain"
                  />
                  <div className="al-label mt-3 space-y-1 text-left">
                    <p>{t('ui.coffeeBank')}: <span className="text-[#F1ECE1]">{bankId}</span></p>
                    <p>{t('ui.coffeeAccount')}: <span className="text-[#F1ECE1]">{accountNo}</span></p>
                    {accountName && (
                      <p>{t('ui.coffeeOwner')}: <span className="text-[#F1ECE1]">{accountName}</span></p>
                    )}
                    <p className="text-[#D4AF37]">{t('ui.coffeeNote')}</p>
                  </div>
                </>
              ) : (
                <p className="al-body py-6 text-[#9FB0C8]">{t('ui.coffeeMissing')}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
`
);

writeUtf8(
    'src/components/ui/CenteredNumericPagination.tsx',
    `'use client';

import { useAppContext } from '@/i18n/AppProviders';

interface Props {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function CenteredNumericPagination({ currentPage, totalPages, onPageChange }: Props) {
  const { t } = useAppContext();
  if (totalPages <= 1) return null;

  const pages: number[] = [];
  const start = Math.max(1, currentPage - 2);
  const end = Math.min(totalPages, currentPage + 2);
  for (let i = start; i <= end; i += 1) pages.push(i);

  return (
    <nav aria-label="Pagination" className="mt-6 flex items-center justify-center gap-1.5">
      <button
        type="button"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        className="al-label rounded-md border border-[#24324A] bg-[#131D2E] px-3 py-1.5 text-[#F1ECE1] disabled:opacity-40 hover:border-[#D4AF37]"
      >
        {t('ui.prevPage')}
      </button>

      {pages.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onPageChange(p)}
          className={
            p === currentPage
              ? 'al-label rounded-md border border-[#D4AF37] bg-[#D4AF37] px-3 py-1.5 font-semibold text-[#0B1320]'
              : 'al-label rounded-md border border-[#24324A] bg-[#131D2E] px-3 py-1.5 text-[#F1ECE1] hover:border-[#D4AF37]'
          }
        >
          {p}
        </button>
      ))}

      <button
        type="button"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        className="al-label rounded-md border border-[#24324A] bg-[#131D2E] px-3 py-1.5 text-[#F1ECE1] disabled:opacity-40 hover:border-[#D4AF37]"
      >
        {t('ui.nextPage')}
      </button>
    </nav>
  );
}
`
);

writeUtf8(
    'src/components/ui/DualHorizontalScrollContainer.tsx',
    `'use client';

import React, { useEffect, useRef, useState } from 'react';

export function DualHorizontalScrollContainer({ children }: { children: React.ReactNode }) {
  const topRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const syncing = useRef<'top' | 'bottom' | null>(null);
  const [contentWidth, setContentWidth] = useState(0);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setContentWidth(el.scrollWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const handleTopScroll = () => {
    if (syncing.current === 'bottom') {
      syncing.current = null;
      return;
    }
    syncing.current = 'top';
    if (bottomRef.current && topRef.current) {
      bottomRef.current.scrollLeft = topRef.current.scrollLeft;
    }
  };

  const handleBottomScroll = () => {
    if (syncing.current === 'top') {
      syncing.current = null;
      return;
    }
    syncing.current = 'bottom';
    if (topRef.current && bottomRef.current) {
      topRef.current.scrollLeft = bottomRef.current.scrollLeft;
    }
  };

  return (
    <div className="w-full">
      <div
        ref={topRef}
        onScroll={handleTopScroll}
        className="al-scrollbar mb-1.5 overflow-x-auto overflow-y-hidden"
        aria-hidden="true"
      >
        <div style={{ width: contentWidth || '100%', height: 1 }} />
      </div>
      <div ref={bottomRef} onScroll={handleBottomScroll} className="al-scrollbar overflow-x-auto">
        <div ref={contentRef} className="min-w-max">
          {children}
        </div>
      </div>
    </div>
  );
}
`
);

writeUtf8(
    'src/app/page.tsx',
    `'use client';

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
          <h1 className="al-heading text-[#D4AF37]">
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
                <td className="al-body px-4 py-3">\\choice</td>
                <td className="al-body px-4 py-3 text-[#D4AF37]">0.62</td>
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
`
);

console.log('\n=== DA BU DU TEP BUOC 2 & 3 — SAN SANG VERIFY:ALL ===');