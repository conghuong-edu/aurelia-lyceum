import fs from 'node:fs';
import path from 'node:path';

function writeUtf8(relPath, content) {
    const abs = path.resolve(relPath);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, 'utf8');
    console.log('[WRITE] ' + relPath);
}

// ============================================================================
// 1. TU DIEN SONG NGU VN/EN DONG BO 1:1 (4 MIEN CHUAN HOC THUAT)
// ============================================================================
const viDict = {
    ui: {
        brandName: 'AURELIA LYCEUM',
        brandTagline: 'Học viện Tri thức Ánh kim',
        navRealm: 'Vương quốc 3D',
        navLyceum: 'Xưởng Khảo thí',
        navJournal: 'Nhật ký Tri thức',
        navAgora: 'Quảng trường Agora',
        navOlympus: 'Quản trị Olympus',
        login: 'Đăng nhập',
        guestMode: 'Chế độ Khách (Demo)',
        backToTop: 'Cuộn lên đầu trang',
        coffeeTitle: 'Mời Admin ly cà phê đá',
        coffeeSubtitle: 'Ủng hộ tinh thần tự nguyện — tách biệt hoàn toàn với gói dịch vụ trả phí.',
        coffeeBank: 'Ngân hàng',
        coffeeAccount: 'Số tài khoản',
        coffeeOwner: 'Chủ tài khoản',
        coffeeNote: 'Nội dung: Ung ho Aurelia Lyceum',
        coffeeMissing: 'Chưa cấu hình biến NEXT_PUBLIC_COFFEE_ACCOUNT_NO trong .env.local.',
        close: 'Đóng',
        prevPage: 'Trước',
        nextPage: 'Sau',
        pageOf: 'Trang',
        scrollHint: 'Bảng dữ liệu rộng — hỗ trợ thanh cuộn ngang đồng bộ trên & dưới',
        mode3d: '3D',
        mode2d: '2D',
        weatherLabel: 'Thời tiết',
        langLabel: 'Ngôn ngữ',
        demoTableTitle: 'Kiểm thử Bảng Ma trận & Chỉ số p-d (Thanh cuộn ngang kép)',
    },
    mythos: {
        lyceum: 'Học viện Lyceum',
        alexandria: 'Thư viện Alexandria',
        atlantis: 'Quần đảo Atlantis',
        weather_mediterranean_dawn: 'Bình minh Địa Trung Hải',
        weather_golden_antiquity: 'Nắng vàng Cổ đại',
        weather_aegean_dusk: 'Hoàng hôn Biển Aegean',
        weather_philosopher_night: 'Đêm sao Triết gia',
        weather_temple_mist: 'Sương mù Đền đài',
    },
    math: {
        curriculumTree: 'Cây Chương trình',
        topicTree: 'Cây Chuyên đề',
        cognitiveLevel: 'Mức độ tư duy',
        difficultyP: 'Độ khó (p)',
        discriminationD: 'Độ phân cách (d)',
        variationTable: 'Bảng biến thiên',
        highOrderApp: 'Vận dụng cao',
        questionFormat: 'Định dạng câu hỏi',
        distractorAnalysis: 'Phân tích nhiễu',
    },
    stem: {
        ai8Layers: 'Kiến trúc AI 8 tầng',
        stemResearch: 'STEM & Nghiên cứu Khoa học',
        innovation: 'Đổi mới Sáng tạo',
        hybridParser: 'Parser LaTeX thuần (0đ)',
    },
};

const enDict = {
    ui: {
        brandName: 'AURELIA LYCEUM',
        brandTagline: 'Academy of Golden Knowledge',
        navRealm: '3D Realm',
        navLyceum: 'Assessment Studio',
        navJournal: 'Knowledge Journal',
        navAgora: 'Agora Forum',
        navOlympus: 'Olympus Admin',
        login: 'Sign In',
        guestMode: 'Guest Mode (Demo)',
        backToTop: 'Back to top',
        coffeeTitle: 'Buy Admin an Iced Coffee',
        coffeeSubtitle: 'Voluntary moral support — strictly separated from paid service plans.',
        coffeeBank: 'Bank',
        coffeeAccount: 'Account No.',
        coffeeOwner: 'Account Holder',
        coffeeNote: 'Memo: Support Aurelia Lyceum',
        coffeeMissing: 'NEXT_PUBLIC_COFFEE_ACCOUNT_NO is not configured in .env.local.',
        close: 'Close',
        prevPage: 'Prev',
        nextPage: 'Next',
        pageOf: 'Page',
        scrollHint: 'Wide data table — synchronized top & bottom horizontal scrollbars',
        mode3d: '3D',
        mode2d: '2D',
        weatherLabel: 'Weather',
        langLabel: 'Language',
        demoTableTitle: 'Matrix & p-d Psychometrics Preview (Dual Horizontal Scroll)',
    },
    mythos: {
        lyceum: 'Lyceum Academy',
        alexandria: 'Library of Alexandria',
        atlantis: 'Atlantis Archipelago',
        weather_mediterranean_dawn: 'Mediterranean Dawn',
        weather_golden_antiquity: 'Golden Antiquity',
        weather_aegean_dusk: 'Aegean Dusk',
        weather_philosopher_night: 'Philosopher Night',
        weather_temple_mist: 'Temple Mist',
    },
    math: {
        curriculumTree: 'Curriculum Tree',
        topicTree: 'Topic Taxonomy',
        cognitiveLevel: 'Cognitive Level',
        difficultyP: 'Difficulty (p)',
        discriminationD: 'Discrimination Index (d)',
        variationTable: 'Variation Table',
        highOrderApp: 'High-Order Application',
        questionFormat: 'Question Format',
        distractorAnalysis: 'Distractor Analysis',
    },
    stem: {
        ai8Layers: '8-Layer AI Architecture',
        stemResearch: 'STEM & Scientific Research',
        innovation: 'Innovation',
        hybridParser: 'Zero-Cost Deterministic LaTeX Parser',
    },
};

writeUtf8('src/i18n/dictionaries/vi.json', JSON.stringify(viDict, null, 2) + '\n');
writeUtf8('src/i18n/dictionaries/en.json', JSON.stringify(enDict, null, 2) + '\n');

// ============================================================================
// 2. CONTEXT SONG NGU VN/EN + 3D/2D + 5 THOI TIET CO DAI
// ============================================================================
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

// ============================================================================
// 3. MIDDLEWARE SUPABASE SSR (LAM MOI PHIEN & BAO VE TUYEN)
// ============================================================================
writeUtf8(
    'src/middleware.ts',
    `import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return supabaseResponse;

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  await supabase.auth.getUser();
  return supabaseResponse;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};
`
);

// ============================================================================
// 4. DESIGN SYSTEM AURELIA LYCEUM (TAILWIND V4 + THANG CHU CUNG)
// ============================================================================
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

/* Khoa cung thang chu chuan Aurelia Lyceum */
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

/* Thanh cuon gon sac net theo phong cach da cam thach toi */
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

// ============================================================================
// 5. BO 5 LINH KIEN UI BAT BUOC
// ============================================================================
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
    onScroll();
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
    const update = () => setContentWidth(el.scrollWidth);
    update();
    const ro = new ResizeObserver(update);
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
    'src/components/ui/MythosTopBar.tsx',
    `'use client';

import Link from 'next/link';
import { Box, CloudSun, Globe, Layers } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';

export function MythosTopBar() {
  const { locale, toggleLocale, renderMode, toggleRenderMode, weather, cycleWeather, t } =
    useAppContext();

  return (
    <header className="sticky top-0 z-30 border-b border-[#24324A] bg-[#0B1320]/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-md border border-[#D4AF37] bg-[#131D2E] text-sm font-bold text-[#D4AF37]">
            AL
          </span>
          <div>
            <div className="text-[15px] font-semibold tracking-wider text-[#D4AF37]">
              {t('ui.brandName')}
            </div>
            <div className="al-label text-[12px]">{t('ui.brandTagline')}</div>
          </div>
        </Link>

        <nav className="hidden items-center gap-5 md:flex">
          <Link href="/journal" className="al-label text-[#F1ECE1] hover:text-[#D4AF37]">
            {t('ui.navJournal')}
          </Link>
          <Link href="/agora" className="al-label text-[#F1ECE1] hover:text-[#D4AF37]">
            {t('ui.navAgora')}
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={cycleWeather}
            title={t('ui.weatherLabel')}
            className="al-label flex items-center gap-1.5 rounded-md border border-[#24324A] bg-[#131D2E] px-2.5 py-1.5 text-[#F1ECE1] hover:border-[#D4AF37]"
          >
            <CloudSun className="h-3.5 w-3.5 text-[#D4AF37]" />
            <span className="hidden sm:inline">{t('mythos.weather_' + weather)}</span>
          </button>

          <button
            type="button"
            onClick={toggleRenderMode}
            className="al-label flex items-center gap-1.5 rounded-md border border-[#24324A] bg-[#131D2E] px-2.5 py-1.5 text-[#F1ECE1] hover:border-[#1E6F8C]"
          >
            {renderMode === '3d' ? (
              <Box className="h-3.5 w-3.5 text-[#1E6F8C]" />
            ) : (
              <Layers className="h-3.5 w-3.5 text-[#D4AF37]" />
            )}
            <span>{renderMode === '3d' ? t('ui.mode3d') : t('ui.mode2d')}</span>
          </button>

          <button
            type="button"
            onClick={toggleLocale}
            aria-label={t('ui.langLabel')}
            className="al-label flex items-center gap-1.5 rounded-md border border-[#24324A] bg-[#131D2E] px-2.5 py-1.5 font-medium text-[#D4AF37] hover:border-[#D4AF37]"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{locale.toUpperCase()}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
`
);

// ============================================================================
// 6. GAN VAO LAYOUT & TRANG CHU KIEM THU DESIGN SYSTEM
// ============================================================================
writeUtf8(
    'src/app/layout.tsx',
    `import type { Metadata } from 'next';
import './globals.css';
import { AppProviders } from '@/i18n/AppProviders';
import { MythosTopBar } from '@/components/ui/MythosTopBar';
import { BackToTopButton } from '@/components/ui/BackToTopButton';
import { IcedCoffeeSupportWidget } from '@/components/ui/IcedCoffeeSupportWidget';

export const metadata: Metadata = {
  title: 'Aurelia Lyceum — Học viện Tri thức Ánh kim',
  description: 'Nền tảng Giáo dục Toán học 3D Thần thoại Hy Lạp, Khảo thí Ma trận & AI 8 tầng.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className="antialiased">
        <AppProviders>
          <MythosTopBar />
          <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
          <BackToTopButton />
          <IcedCoffeeSupportWidget />
        </AppProviders>
      </body>
    </html>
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
          <h1 className="al-heading text-[#D4AF37]">{t('ui.brandName')} — {t('ui.brandTagline')}</h1>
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

console.log('\n=== HOAN TAT SINH BO TEP BUOC 3 ===');