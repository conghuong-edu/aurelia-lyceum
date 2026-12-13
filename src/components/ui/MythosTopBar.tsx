'use client';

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
          <Link href="/billing" className="al-label text-[#F1ECE1] hover:text-[#F3D35E]">
            {t('ui.navBilling')}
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
              <Link
                href="/olympus"
                className="al-label hidden md:inline-flex items-center rounded-md border border-[#E6C24A]/45 bg-[#0B1320] px-2 py-1 text-[11px] font-semibold text-[#E6C24A] hover:border-[#E6C24A]"
              >
                Olympus
              </Link>
              <span className="al-label max-w-[140px] truncate text-xs text-[#F1ECE1]" title={displayName || ''}>
                {displayName}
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
