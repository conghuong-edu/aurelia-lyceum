'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Box,
  Check,
  ChevronDown,
  CloudSun,
  Eye,
  Globe,
  Layers,
  LogIn,
  LogOut,
  Sparkles,
  Star,
} from 'lucide-react';
import { useAppContext, WEATHER_MODES } from '@/i18n/AppProviders';
import type { UserRole } from '@/lib/auth/rbac';
import {
  ROLE_PREVIEW_EVENT,
  ROLE_PREVIEW_STORAGE_KEY,
  STAR_DAILY_EARN_CAP,
  STAR_EARN_RULES,
  STAR_SPEND_RULES,
  STAR_WELCOME_BONUS,
  getVisibleNavItemsForRole,
  resolveEffectiveRole,
  type EffectivePreviewRole,
} from '@/modules/auth/role-view-config';
import {
  SESSION_SYNC_EVENT,
  SESSION_SYNC_REQUEST_EVENT,
  STUDENT_WALLET_EVENT,
  STUDENT_WALLET_STORAGE_KEY,
  type StudentStarWalletState,
} from '@/modules/student/student-profile-engine';

interface Props {
  role: UserRole;
  displayName: string | null;
  creditsBalance?: number;
}

export function MythosTopBar({ role, displayName, creditsBalance = 0 }: Props) {
  const { locale, toggleLocale, renderMode, toggleRenderMode, weather, setWeather, t } =
    useAppContext();
  const [weatherOpen, setWeatherOpen] = useState(false);
  const [starOpen, setStarOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [previewRole, setPreviewRole] = useState<EffectivePreviewRole>('admin');
  const [liveStarBalance, setLiveStarBalance] = useState<number | null>(null);

  const weatherRef = useRef<HTMLDivElement>(null);
  const starRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLDivElement>(null);

  const isGuest = role === 'guest';
  const effectiveRole = resolveEffectiveRole(role, role === 'admin' ? previewRole : null);
  const navItems = getVisibleNavItemsForRole(effectiveRole);
  const showStudentStarBadge = !isGuest && effectiveRole === 'student';
  const baseStars = creditsBalance > 0 ? creditsBalance : STAR_WELCOME_BONUS;
  const displayStars = liveStarBalance !== null ? liveStarBalance : baseStars;

  useEffect(() => {
    const syncAll = () => {
      try {
        if (role === 'admin') {
          const saved = window.localStorage.getItem(ROLE_PREVIEW_STORAGE_KEY);
          if (saved === 'student' || saved === 'teacher' || saved === 'admin') {
            setPreviewRole(saved);
          }
        }
        const rawWallet = window.localStorage.getItem(STUDENT_WALLET_STORAGE_KEY);
        if (rawWallet) {
          const parsed = JSON.parse(rawWallet) as Partial<StudentStarWalletState>;
          if (typeof parsed.balance === 'number') {
            setLiveStarBalance(parsed.balance);
          }
        }
      } catch {
        // Ignore storage errors
      }
    };

    const timer = window.setTimeout(syncAll, 0);

    const onWalletUpdate = (e: Event) => {
      const next = (e as CustomEvent<number>).detail;
      if (typeof next === 'number') setLiveStarBalance(next);
    };
    window.addEventListener(STUDENT_WALLET_EVENT, onWalletUpdate);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(STUDENT_WALLET_EVENT, onWalletUpdate);
    };
  }, [role]);

  // Broadcast actual/effective role & initial credits to KnowledgeTreeHubClient
  useEffect(() => {
    const broadcast = () => {
      window.dispatchEvent(
        new CustomEvent(SESSION_SYNC_EVENT, {
          detail: {
            actualRole: role,
            effectiveRole,
            creditsBalance,
          },
        })
      );
    };
    broadcast();
    window.addEventListener(SESSION_SYNC_REQUEST_EVENT, broadcast);
    return () => window.removeEventListener(SESSION_SYNC_REQUEST_EVENT, broadcast);
  }, [role, effectiveRole, creditsBalance]);

  const handleSelectPreviewRole = (next: EffectivePreviewRole) => {
    setPreviewRole(next);
    setRoleMenuOpen(false);
    try {
      window.localStorage.setItem(ROLE_PREVIEW_STORAGE_KEY, next);
      window.dispatchEvent(new CustomEvent(ROLE_PREVIEW_EVENT, { detail: next }));
    } catch {
      // Ignore storage errors
    }
  };

  useEffect(() => {
    if (!weatherOpen && !starOpen && !roleMenuOpen) return;
    const handlePointer = (e: MouseEvent) => {
      const target = e.target as Node;
      if (weatherRef.current && !weatherRef.current.contains(target)) setWeatherOpen(false);
      if (starRef.current && !starRef.current.contains(target)) setStarOpen(false);
      if (roleRef.current && !roleRef.current.contains(target)) setRoleMenuOpen(false);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setWeatherOpen(false);
        setStarOpen(false);
        setRoleMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointer);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      window.removeEventListener('keydown', handleKey);
    };
  }, [weatherOpen, starOpen, roleMenuOpen]);

  const previewRoleLabel =
    previewRole === 'student'
      ? locale === 'en'
        ? 'Student'
        : 'Học sinh'
      : previewRole === 'teacher'
        ? locale === 'en'
          ? 'Teacher'
          : 'Giáo viên'
        : 'Admin';

  return (
    <header className="sticky top-0 z-30 border-b border-[#24324A] bg-[#0B1320]/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-5 xl:flex-nowrap">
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

        {/* Role-Separated Navigation */}
        <nav className="flex flex-wrap items-center gap-3.5">
          {navItems.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className={
                item.accent
                  ? 'al-label font-semibold text-[#E6C24A] hover:underline'
                  : 'al-label text-[#F1ECE1] hover:text-[#F3D35E]'
              }
            >
              {locale === 'en' ? item.labelEn : item.labelVi}
            </Link>
          ))}
        </nav>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Student Star Wallet Badge */}
          {showStudentStarBadge && (
            <div ref={starRef} className="relative">
              <button
                type="button"
                onClick={() => setStarOpen((v) => !v)}
                className="al-label inline-flex items-center gap-1.5 rounded-md border border-[#E6C24A]/65 bg-[#E6C24A]/15 px-2.5 py-1.5 font-bold text-[#E6C24A] transition hover:bg-[#E6C24A]/25"
                title={
                  locale === 'en'
                    ? 'Study Star Wallet'
                    : 'Ví Sao học tập (Học tích Sao — Mở khóa khối phụ & AI)'
                }
              >
                <Star className="h-3.5 w-3.5 fill-current" />
                <span>{displayStars.toLocaleString('vi-VN')} Sao</span>
              </button>

              {starOpen && (
                <div className="absolute right-0 z-40 mt-1.5 w-80 space-y-3 rounded-xl border border-[#E6C24A]/45 bg-[#0B1320] p-3.5 text-xs shadow-2xl">
                  <div className="flex items-center justify-between border-b border-[#24324A] pb-2">
                    <div className="flex items-center gap-1.5 font-bold text-[#E6C24A]">
                      <Sparkles className="h-4 w-4" />
                      <span>Ví Sao Học tập (1 chiều)</span>
                    </div>
                    <span className="rounded bg-[#E6C24A]/20 px-2 py-0.5 font-mono font-bold text-[#E6C24A]">
                      {displayStars} ★
                    </span>
                  </div>

                  <p className="text-[11px] leading-relaxed text-[#CBD5E1]">
                    Khối lớp chính của bạn mở miễn phí. Tích thêm Sao qua bài học (tối đa{' '}
                    {STAR_DAILY_EARN_CAP} Sao/ngày) để mở khối phụ (50 ★) và dùng tiện ích AI.
                  </p>

                  <div className="space-y-1.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                      Cách học để nhận thêm Sao
                    </div>
                    {STAR_EARN_RULES.map((r) => (
                      <div
                        key={r.id}
                        className="flex items-center justify-between gap-2 rounded-lg bg-[#131D2E] px-2.5 py-1.5 text-[11px]"
                      >
                        <span className="text-[#F1ECE1]">{r.actionVi}</span>
                        <span className="shrink-0 font-mono font-bold text-emerald-300">
                          +{r.delta} ★
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
                      Dùng Sao cho Tiện ích AI
                    </div>
                    {STAR_SPEND_RULES.map((r) => (
                      <div
                        key={r.id}
                        className="flex items-center justify-between gap-2 rounded-lg bg-[#131D2E] px-2.5 py-1.5 text-[11px]"
                      >
                        <span className="text-[#CBD5E1]">{r.actionVi}</span>
                        <span className="shrink-0 font-mono font-bold text-amber-300">
                          {r.delta} ★
                        </span>
                      </div>
                    ))}
                  </div>

                  <Link
                    href="/billing"
                    onClick={() => setStarOpen(false)}
                    className="block rounded-lg border border-[#24324A] bg-[#131D2E] py-1.5 text-center text-[11px] font-semibold text-[#E6C24A] hover:border-[#E6C24A]"
                  >
                    Xem chi tiết Ví Sao &amp; Chính sách cộng đồng →
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Admin-Only Live Role Preview Switcher */}
          {role === 'admin' && (
            <div ref={roleRef} className="relative">
              <button
                type="button"
                onClick={() => setRoleMenuOpen((v) => !v)}
                className={
                  'al-label inline-flex items-center gap-1 rounded-md border px-2 py-1.5 text-[11px] font-bold transition ' +
                  (previewRole === 'admin'
                    ? 'border-[#2E4161] bg-[#131D2E] text-[#CBD5E1] hover:border-[#E6C24A]'
                    : 'border-sky-400 bg-sky-500/20 text-sky-200')
                }
                title="Xem thử giao diện theo từng vai trò (Học sinh / Giáo viên / Admin)"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>{previewRoleLabel}</span>
                <ChevronDown className="h-3 w-3" />
              </button>

              {roleMenuOpen && (
                <div className="absolute right-0 z-40 mt-1.5 w-56 rounded-lg border border-[#2E4161] bg-[#131D2E] p-1.5 shadow-2xl">
                  <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#E6C24A]">
                    Xem thử góc nhìn (Admin)
                  </div>
                  {(
                    [
                      { id: 'admin', label: 'Admin (Đầy đủ quản trị)' },
                      { id: 'teacher', label: 'Giáo viên (Xưởng Khảo thí)' },
                      { id: 'student', label: 'Học sinh (Chỉ học + Ví Sao)' },
                    ] as const
                  ).map((opt) => {
                    const active = previewRole === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectPreviewRole(opt.id)}
                        className={
                          active
                            ? 'flex w-full items-center justify-between rounded-md bg-[#E6C24A] px-2.5 py-1.5 text-left text-xs font-bold text-[#0B1320]'
                            : 'flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs text-[#F1ECE1] hover:bg-[#0B1320]'
                        }
                      >
                        <span>{opt.label}</span>
                        {active && <Check className="h-3.5 w-3.5" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Weather Dropdown */}
          <div ref={weatherRef} className="relative">
            <button
              type="button"
              onClick={() => setWeatherOpen((prev) => !prev)}
              aria-expanded={weatherOpen}
              aria-haspopup="menu"
              title={t('ui.weatherLabel')}
              className="al-label flex items-center gap-1.5 rounded-md border border-[#2E4161] bg-[#131D2E] px-2.5 py-1.5 text-[#F1ECE1] transition hover:border-[#E6C24A]"
            >
              <CloudSun className="h-3.5 w-3.5 text-[#E6C24A]" />
              <span className="hidden xl:inline">{t('mythos.weather_' + weather)}</span>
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
            className="al-label flex items-center gap-1.5 rounded-md border border-[#2E4161] bg-[#131D2E] px-2 py-1.5 text-[#F1ECE1] transition hover:border-[#38A3C7]"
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
            className="al-label flex items-center gap-1 rounded-md border border-[#2E4161] bg-[#131D2E] px-2 py-1.5 font-medium text-[#E6C24A] transition hover:border-[#E6C24A]"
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
              <span
                className="al-label max-w-[190px] sm:max-w-[230px] truncate text-xs font-medium text-[#F1ECE1]"
                title={displayName || ''}
              >
                {displayName}
              </span>
              <button
                type="submit"
                title={t('ui.logout')}
                className="al-label flex items-center gap-1 rounded-md border border-[#E6C24A]/50 bg-[#131D2E] px-2 py-1.5 font-medium text-[#F1ECE1] transition hover:border-[#E6C24A] hover:text-[#E6C24A]"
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
