import fs from 'node:fs';
import path from 'node:path';

function writeUtf8(relPath, content) {
    const abs = path.resolve(relPath);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, 'utf8');
    console.log('[WRITE] ' + relPath);
}

// ============================================================================
// 1. BO SUNG TU DIEN SONG NGU VN/EN CHO THANH BEN & NGAN KEO TOAN MAN HINH
// ============================================================================
function mergeRealm3dDict(relPath, extra) {
    const abs = path.resolve(relPath);
    const current = JSON.parse(fs.readFileSync(abs, 'utf8'));
    current.realm3d = { ...(current.realm3d ?? {}), ...extra };
    fs.writeFileSync(abs, JSON.stringify(current, null, 2) + '\n', 'utf8');
    console.log('[MERGE] ' + relPath);
}

mergeRealm3dDict('src/i18n/dictionaries/vi.json', {
    sanctuariesTitle: 'Các Đền đài',
    collapseRail: 'Thu gọn danh sách Đền đài',
    expandRail: 'Mở danh sách Đền đài',
    openLoopBtn: 'Vào Đền đài (4 bước)',
    closeLoopBtn: 'Đóng bảng học tập',
    expandDrawer: 'Mở rộng bảng học tập',
    splitDrawer: 'Chia đôi với bản đồ',
    demoPill: 'Demo Khách',
    livePill: 'Dữ liệu thật',
});

mergeRealm3dDict('src/i18n/dictionaries/en.json', {
    sanctuariesTitle: 'Sanctuaries',
    collapseRail: 'Collapse Sanctuary Rail',
    expandRail: 'Expand Sanctuary Rail',
    openLoopBtn: 'Enter Sanctuary (4 Steps)',
    closeLoopBtn: 'Close Learning Panel',
    expandDrawer: 'Expand Learning Panel',
    splitDrawer: 'Split with Map',
    demoPill: 'Guest Demo',
    livePill: 'Live Sync',
});

// ============================================================================
// 2. NOI RONG KHUNG CHUA TOAN HE THONG (MAX-W-1680PX, GIAM DEM THUA)
// ============================================================================
writeUtf8(
    'src/app/layout.tsx',
    `import type { Metadata } from 'next';
import { Suspense } from 'react';
import './globals.css';
import 'katex/dist/katex.min.css';
import { AppProviders } from '@/i18n/AppProviders';
import { MythosTopBar } from '@/components/ui/MythosTopBar';
import { MythosTopBarSession } from '@/components/ui/MythosTopBarSession';
import { MythosFooter } from '@/components/ui/MythosFooter';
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
          <div className="flex min-h-screen flex-col">
            <Suspense fallback={<MythosTopBar role="guest" displayName={null} />}>
              <MythosTopBarSession />
            </Suspense>
            <main className="mx-auto w-full max-w-[1680px] flex-1 px-3 py-3 sm:px-5">
              {children}
            </main>
            <MythosFooter />
          </div>
          <BackToTopButton />
          <IcedCoffeeSupportWidget />
        </AppProviders>
      </body>
    </html>
  );
}
`
);

// ============================================================================
// 3. THANH DIEU HUONG GON MANH + DROPDOWN 5 THOI TIET GOC PHAI TREN
// ============================================================================
writeUtf8(
    'src/components/ui/MythosTopBar.tsx',
    `'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Box, Check, ChevronDown, CloudSun, Globe, Layers, LogIn, LogOut } from 'lucide-react';
import { useAppContext, WEATHER_MODES } from '@/i18n/AppProviders';
import type { UserRole } from '@/lib/auth/rbac';

interface Props {
  role: UserRole;
  displayName: string | null;
}

export function MythosTopBar({ role, displayName }: Props) {
  const { locale, toggleLocale, renderMode, toggleRenderMode, weather, setWeather, t } =
    useAppContext();
  const [weatherOpen, setWeatherOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isGuest = role === 'guest';

  useEffect(() => {
    if (!weatherOpen) return;
    const handlePointer = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setWeatherOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setWeatherOpen(false);
    };
    document.addEventListener('mousedown', handlePointer);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      window.removeEventListener('keydown', handleKey);
    };
  }, [weatherOpen]);

  return (
    <header className="sticky top-0 z-30 border-b border-[#24324A] bg-[#0B1320]/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-5">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E6C24A] bg-[#131D2E] text-xs font-bold text-[#E6C24A]">
            AL
          </span>
          <div className="leading-tight">
            <div className="text-[14px] font-semibold tracking-wider text-[#E6C24A]">
              {t('ui.brandName')}
            </div>
            <div className="al-label hidden text-[11px] sm:block">{t('ui.brandTagline')}</div>
          </div>
        </Link>

        <nav className="flex flex-wrap items-center gap-4">
          <Link href="/realm" className="al-label text-[#F1ECE1] hover:text-[#F3D35E]">
            {t('ui.navRealm')}
          </Link>
          {(role === 'teacher' || role === 'admin') && (
            <Link href="/lyceum" className="al-label text-[#F1ECE1] hover:text-[#F3D35E]">
              {t('ui.navLyceum')}
            </Link>
          )}
          <Link href="/journal" className="al-label text-[#F1ECE1] hover:text-[#F3D35E]">
            {t('ui.navJournal')}
          </Link>
          <Link href="/agora" className="al-label text-[#F1ECE1] hover:text-[#F3D35E]">
            {t('ui.navAgora')}
          </Link>
          {role === 'admin' && (
            <Link href="/olympus" className="al-label text-[#E6C24A] hover:underline">
              {t('ui.navOlympus')}
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-1.5">
          {/* Weather Dropdown (5 che do thoi tiet gon trong 1 thanh so xuong) */}
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setWeatherOpen((prev) => !prev)}
              aria-expanded={weatherOpen}
              aria-haspopup="menu"
              title={t('ui.weatherLabel')}
              className="al-label flex items-center gap-1.5 rounded-md border border-[#2E4161] bg-[#131D2E] px-2.5 py-1.5 text-[#F1ECE1] transition hover:border-[#E6C24A]"
            >
              <CloudSun className="h-3.5 w-3.5 text-[#E6C24A]" />
              <span className="hidden lg:inline">{t('mythos.weather_' + weather)}</span>
              <ChevronDown className="h-3.5 w-3.5 text-[#B8C7DC]" />
            </button>

            {weatherOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-1.5 w-56 rounded-lg border border-[#2E4161] bg-[#131D2E] p-1.5 shadow-2xl"
              >
                <div className="al-label px-2.5 py-1 text-[11px] uppercase tracking-wider text-[#E6C24A]">
                  {t('ui.weatherLabel')}
                </div>
                {WEATHER_MODES.map((mode) => {
                  const active = weather === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setWeather(mode);
                        setWeatherOpen(false);
                      }}
                      className={
                        active
                          ? 'al-label flex w-full items-center justify-between rounded-md bg-[#E6C24A] px-2.5 py-1.5 text-left font-bold text-[#0B1320]'
                          : 'al-label flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-[#F1ECE1] hover:bg-[#0B1320] hover:text-[#E6C24A]'
                      }
                    >
                      <span>{t('mythos.weather_' + mode)}</span>
                      {active && <Check className="h-3.5 w-3.5" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={toggleRenderMode}
            title={renderMode === '3d' ? t('realm3d.switch2d') : t('realm3d.switch3d')}
            className="al-label flex items-center gap-1.5 rounded-md border border-[#2E4161] bg-[#131D2E] px-2.5 py-1.5 text-[#F1ECE1] transition hover:border-[#38A3C7]"
          >
            {renderMode === '3d' ? (
              <Box className="h-3.5 w-3.5 text-[#38A3C7]" />
            ) : (
              <Layers className="h-3.5 w-3.5 text-[#E6C24A]" />
            )}
            <span>{renderMode === '3d' ? t('ui.mode3d') : t('ui.mode2d')}</span>
          </button>

          <button
            type="button"
            onClick={toggleLocale}
            aria-label={t('ui.langLabel')}
            className="al-label flex items-center gap-1 rounded-md border border-[#2E4161] bg-[#131D2E] px-2.5 py-1.5 font-medium text-[#E6C24A] transition hover:border-[#E6C24A]"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{locale.toUpperCase()}</span>
          </button>

          {isGuest ? (
            <Link
              href="/login"
              className="al-label flex items-center gap-1.5 rounded-md border border-[#E6C24A]/80 bg-[#131D2E] px-2.5 py-1.5 font-medium text-[#F1ECE1] transition hover:border-[#E6C24A] hover:bg-[#1E6F8C]/25"
            >
              <LogIn className="h-3.5 w-3.5 text-[#E6C24A]" />
              <span>{t('ui.login')}</span>
            </Link>
          ) : (
            <form action="/auth/signout" method="post" className="flex items-center gap-1.5">
              <span className="al-label hidden xl:inline text-[#F1ECE1]">
                {displayName} · <span className="text-[#E6C24A]">{t('ui.role_' + role)}</span>
              </span>
              <button
                type="submit"
                title={t('ui.logout')}
                className="al-label flex items-center gap-1 rounded-md border border-[#E6C24A]/50 bg-[#131D2E] px-2.5 py-1.5 font-medium text-[#F1ECE1] transition hover:border-[#E6C24A] hover:text-[#E6C24A]"
              >
                <LogOut className="h-3.5 w-3.5 text-[#E6C24A]" />
                <span className="hidden md:inline">{t('ui.logout')}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </header>
  );
}
`
);

// ============================================================================
// 4. CAP NHAT AURELIAWORLD3D FILL 100% KHUNG & RESIZEOBSERVER MUOT MA
// ============================================================================
const world3dPath = path.resolve('src/components/realm/AureliaWorld3D.tsx');
if (fs.existsSync(world3dPath)) {
    let wSrc = fs.readFileSync(world3dPath, 'utf8');

    // Them ResizeObserver de co gian muot khi dong/mo thanh ben trai hoac ngan keo phai
    if (!wSrc.includes('ResizeObserver')) {
        wSrc = wSrc.replace(
            "    window.addEventListener('resize', handleResize);",
            [
                "    window.addEventListener('resize', handleResize);",
                '    const ro = new ResizeObserver(() => handleResize());',
                '    ro.observe(container);',
            ].join('\n')
        );
        wSrc = wSrc.replace(
            "      window.removeEventListener('resize', handleResize);",
            [
                '      ro.disconnect();',
                "      window.removeEventListener('resize', handleResize);",
            ].join('\n')
        );
    }

    // Doi chieu cao co dinh 440px -> h-full w-full de chiem tron san khau
    wSrc = wSrc
        .replace(
            'className="flex h-[420px] items-center justify-center rounded-xl border border-[#2E4161] bg-[#0B1320] p-6 text-center"',
            'className="flex h-full w-full items-center justify-center bg-[#0B1320] p-6 text-center"'
        )
        .replace(
            'className="relative overflow-hidden rounded-xl border border-[#2E4161] bg-[#0B1320]"',
            'className="relative h-full w-full overflow-hidden bg-[#0B1320]"'
        )
        .replace(
            'className="h-[440px] w-full cursor-grab active:cursor-grabbing"',
            'className="h-full w-full cursor-grab active:cursor-grabbing"'
        );

    fs.writeFileSync(world3dPath, wSrc, 'utf8');
    console.log('[UPDATE] src/components/realm/AureliaWorld3D.tsx');
}

// ============================================================================
// 5. CAP NHAT AURELIAMAP2D FILL 100% KHUNG
// ============================================================================
writeUtf8(
    'src/components/realm/AureliaMap2D.tsx',
    `'use client';

import React from 'react';
import { Compass, Lock, ShieldCheck } from 'lucide-react';
import { useAppContext, type WeatherMode } from '@/i18n/AppProviders';
import { getWeatherPreset, type ComputedRealmState } from '@/modules/realm-engine';

interface Props {
  realms: ComputedRealmState[];
  selectedSlug: string;
  weather: WeatherMode;
  onSelectRealm: (slug: string) => void;
}

export function AureliaMap2D({ realms, selectedSlug, weather, onSelectRealm }: Props) {
  const { locale, t } = useAppContext();
  const preset = getWeatherPreset(weather);

  return (
    <div
      className="relative flex h-full w-full flex-col overflow-hidden p-3"
      style={{
        background: \`radial-gradient(circle at 30% 25%, \${preset.horizonHex} 0%, \${preset.skyHex} 60%, #0B1320 100%)\`,
      }}
    >
      <div className="relative flex-1 overflow-hidden rounded-lg border border-[#2E4161]/70 bg-[#0B1320]/40">
        <svg viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid meet" className="h-full w-full">
          <g stroke="#24324A" strokeWidth="1" strokeDasharray="4 6" opacity="0.7">
            <line x1="0" y1="125" x2="1000" y2="125" />
            <line x1="0" y1="250" x2="1000" y2="250" />
            <line x1="0" y1="375" x2="1000" y2="375" />
            <line x1="250" y1="0" x2="250" y2="500" />
            <line x1="500" y1="0" x2="500" y2="500" />
            <line x1="750" y1="0" x2="750" y2="500" />
          </g>

          {realms.slice(0, -1).map((item, idx) => {
            const next = realms[idx + 1];
            const x1 = item.coords2d.x * 10;
            const y1 = item.coords2d.y * 5;
            const x2 = next.coords2d.x * 10;
            const y2 = next.coords2d.y * 5;
            const cx = (x1 + x2) / 2;
            const cy = Math.min(y1, y2) - 55;
            return (
              <path
                key={item.realm.id}
                d={\`M \${x1} \${y1} Q \${cx} \${cy} \${x2} \${y2}\`}
                fill="none"
                stroke={next.isUnlocked ? '#E6C24A' : '#475569'}
                strokeWidth="3"
                strokeDasharray="10 8"
              />
            );
          })}

          {realms.map((item) => {
            const cx = item.coords2d.x * 10;
            const cy = item.coords2d.y * 5;
            const isSelected = item.realm.slug === selectedSlug;
            return (
              <g
                key={item.realm.id}
                onClick={() => onSelectRealm(item.realm.slug)}
                className="cursor-pointer"
              >
                <ellipse
                  cx={cx}
                  cy={cy + 8}
                  rx="82"
                  ry="36"
                  fill="#131D2E"
                  stroke={isSelected ? '#F3D35E' : item.isMastered ? '#10B981' : '#2E4161'}
                  strokeWidth={isSelected ? '3.5' : '2'}
                />
                {isSelected && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r="50"
                    fill="none"
                    stroke="#E6C24A"
                    strokeWidth="2"
                    strokeDasharray="6 6"
                  />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r="24"
                  fill={item.isMastered ? '#065F46' : item.isUnlocked ? '#E6C24A' : '#1E293B'}
                  stroke="#F1ECE1"
                  strokeWidth="2"
                />
                <text
                  x={cx}
                  y={cy + 5}
                  textAnchor="middle"
                  fontSize="14"
                  fontWeight="700"
                  fill={item.isMastered ? '#F1ECE1' : item.isUnlocked ? '#0B1320' : '#94A3B8'}
                >
                  {item.masteryScore}%
                </text>
                <text
                  x={cx}
                  y={cy + 64}
                  textAnchor="middle"
                  fontSize="15"
                  fontWeight="600"
                  fill="#F1ECE1"
                >
                  {locale === 'vi' ? item.realm.mythos_title_vi : item.realm.mythos_title_en}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap gap-3 rounded-md border border-[#2E4161] bg-[#0B1320]/90 px-3 py-1.5">
          <span className="al-label inline-flex items-center gap-1 text-[#E6C24A]">
            <Compass className="h-3.5 w-3.5" /> {t('realm3d.statusUnlocked')}
          </span>
          <span className="al-label inline-flex items-center gap-1 text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" /> {t('realm3d.statusMastered')}
          </span>
          <span className="al-label inline-flex items-center gap-1 text-slate-400">
            <Lock className="h-3.5 w-3.5" /> {t('realm3d.statusLocked')}
          </span>
        </div>
      </div>
    </div>
  );
}
`
);

// ============================================================================
// 6. REALMSHELLCLIENT: BO CUC BUONG LAI TOAN MAN HINH (KHONG TRUNG LAP NUT)
// ============================================================================
writeUtf8(
    'src/components/zones/RealmShellClient.tsx',
    `'use client';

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
  type RealmProgressRecord,
  type RealmRecord,
} from '@/modules/realm-engine';
import { AureliaMap2D } from '@/components/realm/AureliaMap2D';
import { SanctuaryLoopPanel } from '@/components/realm/SanctuaryLoopPanel';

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
                      style={{ width: \`\${item.masteryScore}%\` }}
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
            />
          ) : (
            <AureliaMap2D
              realms={computedRealms}
              selectedSlug={activeRealmState?.realm.slug ?? ''}
              weather={weather}
              onSelectRealm={handleSelectRealm}
            />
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
`
);

console.log('\n=== HOAN TAT NANG CAP BO CUC TOAN MAN HINH (COCKPIT UX — 0 TRUNG LAP) ===');