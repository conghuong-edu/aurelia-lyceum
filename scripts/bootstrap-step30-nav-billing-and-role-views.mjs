import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function writeFile(relPath, content) {
    const fullPath = path.join(ROOT, relPath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content.replace(/\r\n/g, '\n'), 'utf8');
    console.log('[WRITE]', relPath);
}

function readClean(relPath) {
    return fs.readFileSync(path.join(ROOT, relPath), 'utf8').replace(/\r\n/g, '\n');
}

// ============================================================================
// 1. PURE ROLE NAVIGATION & ONE-WAY STAR ECONOMY CONFIG
// ============================================================================
writeFile(
    'src/modules/auth/role-view-config.ts',
    String.raw`import type { UserRole } from '@/lib/auth/rbac';

export type EffectivePreviewRole = 'student' | 'teacher' | 'admin';

export const ROLE_PREVIEW_STORAGE_KEY = 'aurelia_admin_role_preview_v1';
export const ROLE_PREVIEW_EVENT = 'aurelia:role-preview';

export interface RoleNavItem {
  id: 'knowledge_tree' | 'realm' | 'lyceum' | 'journal' | 'agora' | 'billing' | 'olympus';
  href: string;
  labelVi: string;
  labelEn: string;
  accent?: boolean;
}

export interface StarEconomyRule {
  id: string;
  actionVi: string;
  actionEn: string;
  delta: number;
  noteVi: string;
}

export const STAR_WELCOME_BONUS = 30;
export const STAR_DAILY_EARN_CAP = 30;

export const STAR_EARN_RULES: StarEconomyRule[] = [
  {
    id: 'earn-unit',
    actionVi: 'Hoàn thành 1 Dạng toán (Thử sức)',
    actionEn: 'Complete 1 Problem Type',
    delta: 3,
    noteVi: 'Tự động cộng khi đạt 100% câu thử sức của dạng',
  },
  {
    id: 'earn-lesson',
    actionVi: 'Hoàn thành Luyện tập cuối Bài (≥ 80%)',
    actionEn: 'Complete End-of-Lesson Practice (≥ 80%)',
    delta: 10,
    noteVi: 'Gồm Trắc nghiệm, Đúng/Sai và Trả lời ngắn',
  },
  {
    id: 'earn-chapter',
    actionVi: 'Chinh phục Bài tập cuối Chương (≥ 80%)',
    actionEn: 'Master End-of-Chapter Review (≥ 80%)',
    delta: 25,
    noteVi: 'Thưởng mốc hoàn thành trọn vẹn một chương',
  },
  {
    id: 'earn-streak',
    actionVi: 'Chuỗi học đều đặn 7 ngày liên tiếp',
    actionEn: '7-Day Study Streak',
    delta: 15,
    noteVi: 'Khích lệ duy trì thói quen tự học mỗi ngày',
  },
];

export const STAR_SPEND_RULES: StarEconomyRule[] = [
  {
    id: 'spend-hint',
    actionVi: 'Hỏi Gia sư AI gợi ý từng bước giải',
    actionEn: 'AI Tutor Step-by-Step Hint',
    delta: -2,
    noteVi: 'Chỉ dùng khi bị kẹt sau khi đã xem gợi ý miễn phí',
  },
  {
    id: 'spend-grade-essay',
    actionVi: 'Chụp vở tự luận nhờ AI soi lỗi & chấm điểm',
    actionEn: 'AI Essay Photo Grading & Feedback',
    delta: -5,
    noteVi: 'Chỉ rõ bước sai dấu, sai điều kiện và cách trình bày',
  },
  {
    id: 'spend-similar',
    actionVi: 'Tạo đề luyện tương tự theo lỗ hổng p–d',
    actionEn: 'Generate Adaptive p–d Drill',
    delta: -5,
    noteVi: 'Cá nhân hóa câu hỏi theo đúng dạng toán còn yếu',
  },
];

export function resolveEffectiveRole(
  actualRole: UserRole,
  previewRole: EffectivePreviewRole | null
): UserRole {
  if (actualRole !== 'admin' || !previewRole) return actualRole;
  return previewRole;
}

export function getVisibleNavItemsForRole(effectiveRole: UserRole): RoleNavItem[] {
  const treeItem: RoleNavItem = {
    id: 'knowledge_tree',
    href: '/lyceum/knowledge-tree',
    labelVi: 'Cây Tri thức',
    labelEn: 'Knowledge Tree',
  };
  const realmItem: RoleNavItem = {
    id: 'realm',
    href: '/realm',
    labelVi: 'Vương quốc 3D',
    labelEn: '3D Realm',
  };
  const lyceumItem: RoleNavItem = {
    id: 'lyceum',
    href: '/lyceum',
    labelVi: 'Xưởng Khảo thí',
    labelEn: 'Exam Forge',
  };
  const journalItem: RoleNavItem = {
    id: 'journal',
    href: '/journal',
    labelVi: 'Nhật ký Tri thức',
    labelEn: 'Journal',
  };
  const agoraItem: RoleNavItem = {
    id: 'agora',
    href: '/agora',
    labelVi: 'Quảng trường Agora',
    labelEn: 'Agora Forum',
  };

  // Student & Guest: Clean, zero-commerce learning bar (no Exam Forge, no Billing, no Olympus)
  if (effectiveRole === 'student' || effectiveRole === 'guest') {
    return [treeItem, realmItem, journalItem, agoraItem];
  }

  // Teacher: Learning tree + Exam Forge + Teacher Tool Plans (no Olympus)
  if (effectiveRole === 'teacher') {
    return [
      treeItem,
      lyceumItem,
      realmItem,
      journalItem,
      agoraItem,
      {
        id: 'billing',
        href: '/billing',
        labelVi: 'Gói công cụ GV',
        labelEn: 'Teacher Plans',
      },
    ];
  }

  // Admin: Full system visibility
  return [
    treeItem,
    realmItem,
    lyceumItem,
    journalItem,
    agoraItem,
    {
      id: 'billing',
      href: '/billing',
      labelVi: 'Gói & Biên lai',
      labelEn: 'Plans & Billing',
    },
    {
      id: 'olympus',
      href: '/olympus',
      labelVi: 'Quản trị Olympus',
      labelEn: 'Olympus Admin',
      accent: true,
    },
  ];
}
`
);

// ============================================================================
// 2. PATCH billing-engine.ts (ADD IDEMPOTENT PENDING REUSE + 2026 TAX LABEL)
// ============================================================================
{
    const rel = 'src/modules/billing/billing-engine.ts';
    let src = readClean(rel);

    if (!src.includes('export function findReusablePendingOrder')) {
        const addition = String.raw`
/**
 * Prevents duplicate pending VietQR orders when a user clicks the same plan repeatedly
 * within a short window (default 15 minutes).
 */
export function findReusablePendingOrder(
  transactions: PaymentTransactionItem[],
  planId: string,
  planCode: string,
  nowMs: number,
  windowMinutes = 15
): PaymentTransactionItem | null {
  const maxAgeMs = Math.max(1, windowMinutes) * 60 * 1000;
  for (const tx of transactions) {
    if (tx.status !== 'pending') continue;
    const samePlan = tx.plan_id === planId || tx.plan_code === planCode;
    if (!samePlan) continue;
    const createdMs = Date.parse(tx.created_at);
    if (!Number.isFinite(createdMs)) return tx;
    if (nowMs - createdMs <= maxAgeMs) {
      return tx;
    }
  }
  return null;
}

/**
 * 2026 Vietnam tax regime label (Decree 68/2026 & Decree 141/2026: no hardcoded 7% lump-sum tax).
 */
export function getTaxComplianceDisplay(
  tx: Pick<PaymentTransactionItem, 'status' | 'invoice_requested'>
): string {
  if (tx.status !== 'paid') return 'Chờ đối soát';
  return tx.invoice_requested ? 'Xuất HĐĐT (2026)' : 'Kê khai theo pháp nhân 2026';
}
`;
        src = src.trimEnd() + '\n' + addition;
        writeFile(rel, src);
    } else {
        console.log('[OK] billing-engine.ts da co findReusablePendingOrder');
    }
}

// ============================================================================
// 3. UPGRADE MythosTopBar.tsx (3-ROLE NAV + STUDENT STAR WALLET + ADMIN PREVIEW)
// ============================================================================
writeFile(
    'src/components/ui/MythosTopBar.tsx',
    String.raw`'use client';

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

  const weatherRef = useRef<HTMLDivElement>(null);
  const starRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLDivElement>(null);

  const isGuest = role === 'guest';
  const effectiveRole = resolveEffectiveRole(role, role === 'admin' ? previewRole : null);
  const navItems = getVisibleNavItemsForRole(effectiveRole);
  const showStudentStarBadge = !isGuest && effectiveRole === 'student';
  const displayStars = creditsBalance > 0 ? creditsBalance : STAR_WELCOME_BONUS;

  useEffect(() => {
    if (role !== 'admin') return;
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(ROLE_PREVIEW_STORAGE_KEY);
        if (saved === 'student' || saved === 'teacher' || saved === 'admin') {
          setPreviewRole(saved);
        }
      } catch {
        // Ignore storage errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [role]);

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
          {/* Student Star Wallet Badge & Non-Pushy Community Popover */}
          {showStudentStarBadge && (
            <div ref={starRef} className="relative">
              <button
                type="button"
                onClick={() => setStarOpen((v) => !v)}
                className="al-label inline-flex items-center gap-1.5 rounded-md border border-[#E6C24A]/65 bg-[#E6C24A]/15 px-2.5 py-1.5 font-bold text-[#E6C24A] transition hover:bg-[#E6C24A]/25"
                title={locale === 'en' ? 'Study Star Wallet' : 'Ví Sao học tập (Học tích Sao — Đổi tiện ích AI)'}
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
                    Toàn bộ <strong className="text-white">Cây Tri thức miễn phí 100%</strong>. Bạn
                    tích Sao qua tiến độ học thật (tối đa {STAR_DAILY_EARN_CAP} Sao/ngày) để dùng các
                    tiện ích AI mà không cần trả phí.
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
                className="al-label max-w-[110px] truncate text-xs text-[#F1ECE1]"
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
`
);

// ============================================================================
// 4. UPDATE MythosTopBarSession.tsx TO PASS USER CREDITS BALANCE
// ============================================================================
writeFile(
    'src/components/ui/MythosTopBarSession.tsx',
    String.raw`import { connection } from 'next/server';
import { getServerSession } from '@/lib/auth/session';
import { createClient } from '@/lib/supabase/server';
import { computeAppendOnlyBalance } from '@/modules/billing';
import { MythosTopBar } from './MythosTopBar';

export async function MythosTopBarSession() {
  await connection();
  const session = await getServerSession();
  const displayLabel = session.profile
    ? session.profile.is_under_16 && session.profile.alias_code
      ? session.profile.alias_code
      : session.profile.display_name
    : null;

  let creditsBalance = 0;
  if (!session.isGuest && session.profile) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from('user_credits_ledger')
        .select('delta')
        .eq('user_id', session.profile.id)
        .limit(100);
      creditsBalance = computeAppendOnlyBalance((data ?? []).map((r) => Number(r.delta ?? 0)));
    } catch {
      creditsBalance = 0;
    }
  }

  return (
    <MythosTopBar
      role={session.role}
      displayName={displayLabel}
      creditsBalance={creditsBalance}
    />
  );
}
`
);

// ============================================================================
// 5. UPGRADE BillingPortalClient.tsx (MODAL QR + ANTI-DUPLICATE + COMMUNITY MODE + 2026 TAX)
// ============================================================================
writeFile(
    'src/components/billing/BillingPortalClient.tsx',
    String.raw`'use client';

/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  CheckCircle2,
  Coins,
  Copy,
  CreditCard,
  Loader2,
  Lock,
  QrCode,
  Receipt,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import {
  buildReceiptNumber,
  findReusablePendingOrder,
  getTaxComplianceDisplay,
  type CreditsLedgerEntry,
  type PaymentTransactionItem,
  type ServicePlanItem,
} from '@/modules/billing';
import {
  ROLE_PREVIEW_EVENT,
  ROLE_PREVIEW_STORAGE_KEY,
  STAR_DAILY_EARN_CAP,
  STAR_EARN_RULES,
  STAR_SPEND_RULES,
  STAR_WELCOME_BONUS,
  type EffectivePreviewRole,
} from '@/modules/auth/role-view-config';

interface Props {
  isGuest: boolean;
  isAdmin: boolean;
  currentTier: string;
  creditsBalance: number;
  plans: ServicePlanItem[];
  transactions: PaymentTransactionItem[];
  ledger: CreditsLedgerEntry[];
}

export function BillingPortalClient({
  isGuest,
  isAdmin,
  currentTier,
  creditsBalance: initialBalance,
  plans,
  transactions: initialTx,
  ledger: initialLedger,
}: Props) {
  const { locale, t } = useAppContext();
  const [balance, setBalance] = useState(initialBalance);
  const [transactions, setTransactions] = useState<PaymentTransactionItem[]>(initialTx);
  const [ledger, setLedger] = useState<CreditsLedgerEntry[]>(initialLedger);
  const [activeOrder, setActiveOrder] = useState<PaymentTransactionItem | null>(null);
  const [invoiceRequested, setInvoiceRequested] = useState(false);
  const [buyerTaxCode, setBuyerTaxCode] = useState('');
  const [busyPlan, setBusyPlan] = useState<string | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Community Free Mode default unless NEXT_PUBLIC_ENABLE_LIVE_BILLING === 'true'
  const liveBillingEnvEnabled = process.env.NEXT_PUBLIC_ENABLE_LIVE_BILLING === 'true';
  const [adminTestCheckout, setAdminTestCheckout] = useState(false);
  const [previewRole, setPreviewRole] = useState<EffectivePreviewRole>('admin');

  useEffect(() => {
    if (!isAdmin) return;
    const syncRole = () => {
      try {
        const saved = window.localStorage.getItem(ROLE_PREVIEW_STORAGE_KEY);
        if (saved === 'student' || saved === 'teacher' || saved === 'admin') {
          setPreviewRole(saved);
        }
      } catch {
        // Ignore storage errors
      }
    };
    const timer = window.setTimeout(syncRole, 0);
    const handler = (e: Event) => {
      const next = (e as CustomEvent<EffectivePreviewRole>).detail;
      if (next === 'student' || next === 'teacher' || next === 'admin') {
        setPreviewRole(next);
      }
    };
    window.addEventListener(ROLE_PREVIEW_EVENT, handler);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(ROLE_PREVIEW_EVENT, handler);
    };
  }, [isAdmin]);

  useEffect(() => {
    if (!activeOrder) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveOrder(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeOrder]);

  const effectiveIsAdmin = isAdmin && previewRole === 'admin';
  const isStudentPreview = isAdmin && previewRole === 'student';
  const canCreateCheckout = liveBillingEnvEnabled || (effectiveIsAdmin && adminTestCheckout);

  const bankId = process.env.NEXT_PUBLIC_COFFEE_BANK_ID || 'MB';
  const accountNo = process.env.NEXT_PUBLIC_COFFEE_ACCOUNT_NO || '';
  const accountName = process.env.NEXT_PUBLIC_COFFEE_ACCOUNT_NAME || '';

  const handleCopyOrderCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2200);
    } catch {
      // Ignore clipboard error
    }
  };

  const handleCreateOrder = async (plan: ServicePlanItem) => {
    if (busyPlan) return;
    setNotice(null);

    // Client-side idempotency: reuse any recent pending order for the same plan (15-min window)
    const reusable = findReusablePendingOrder(transactions, plan.id, plan.code, Date.now(), 15);
    if (reusable) {
      setActiveOrder(reusable);
      setNotice(
        'Đang mở lại mã VietQR của đơn chờ ' +
          reusable.provider_tx_id +
          ' (tránh tạo trùng đơn thanh toán).'
      );
      return;
    }

    setBusyPlan(plan.code);
    try {
      const res = await fetch('/api/payments/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planCode: plan.code,
          invoiceRequested,
          buyerTaxCode: invoiceRequested ? buyerTaxCode.trim() : null,
        }),
      });
      const json = (await res.json()) as {
        transaction?: PaymentTransactionItem;
        error?: string;
      };
      if (!res.ok || !json.transaction) {
        setNotice(json.error || 'Không thể tạo đơn thanh toán.');
        return;
      }
      const created: PaymentTransactionItem = {
        ...json.transaction,
        plan_code: json.transaction.plan_code ?? plan.code,
      };
      setActiveOrder(created);
      setTransactions((prev) => [created, ...prev]);
    } finally {
      setBusyPlan(null);
    }
  };

  const handleSimulateWebhook = async (tx: PaymentTransactionItem) => {
    setConfirmBusy(true);
    setNotice(null);
    try {
      const res = await fetch('/api/payments/webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          providerTxId: tx.provider_tx_id,
          transferAmount: tx.amount_vnd,
          content: 'TT DICH VU ' + tx.provider_tx_id,
        }),
      });
      const json = (await res.json()) as {
        reconciled?: boolean;
        receiptNo?: string;
        creditsGranted?: number;
        error?: string;
      };
      if (!res.ok || !json.reconciled) {
        setNotice(json.error || 'Đối soát chưa thực hiện.');
        return;
      }
      setTransactions((prev) =>
        prev.map((item) =>
          item.id === tx.id ? { ...item, status: 'paid', paid_at: new Date().toISOString() } : item
        )
      );
      const granted = Number(json.creditsGranted ?? 0);
      if (granted > 0) {
        setBalance((b) => b + granted);
        setLedger((prev) => [
          {
            id: 'live-' + (prev.length + 1),
            user_id: tx.user_id,
            delta: granted,
            reason: 'plan_purchase',
            ref_id: tx.id,
            created_at: new Date().toISOString(),
          },
          ...prev,
        ]);
      }
      setActiveOrder(null);
      setNotice('Đã đối soát biên lai ' + json.receiptNo + ' (+' + granted + ' Sao/Credits).');
    } finally {
      setConfirmBusy(false);
    }
  };

  const orderQrUrl =
    activeOrder && accountNo
      ? 'https://img.vietqr.io/image/' +
        encodeURIComponent(bankId) +
        '-' +
        encodeURIComponent(accountNo) +
        '-compact2.png?amount=' +
        activeOrder.amount_vnd +
        '&addInfo=' +
        encodeURIComponent(activeOrder.provider_tx_id) +
        '&accountName=' +
        encodeURIComponent(accountName)
      : '';

  const displayStars = balance > 0 ? balance : STAR_WELCOME_BONUS;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#2E4161] bg-[#131D2E] px-5 py-3.5">
        <div>
          <h1 className="al-heading text-[#E6C24A]">
            {isStudentPreview ? 'Ví Sao Học tập & Chính sách Cộng đồng' : t('billing8.title')}
          </h1>
          <p className="al-label mt-0.5 text-[#C7D4E6]">
            {isStudentPreview
              ? 'Toàn bộ Cây Tri thức mở miễn phí 100% — Học tích Sao để đổi tiện ích Gia sư & Chấm tự luận AI.'
              : t('billing8.subtitle')}
          </p>
        </div>

        {!isGuest && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-lg border border-[#2E4161] bg-[#0B1320] px-3.5 py-2">
              <div className="al-label text-[11px]">{t('billing8.currentTier')}</div>
              <div className="font-bold uppercase text-[#38A3C7]">
                {isStudentPreview ? 'Học sinh' : currentTier}
              </div>
            </div>
            <div className="rounded-lg border border-[#E6C24A]/50 bg-[#0B1320] px-3.5 py-2">
              <div className="al-label text-[11px]">
                {isStudentPreview ? 'Ví Sao hiện có' : t('billing8.creditsBalance')}
              </div>
              <div className="flex items-center gap-1.5 font-bold text-[#E6C24A]">
                <Star className="h-4 w-4 fill-current" />
                {displayStars.toLocaleString('vi-VN')}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Legal & Community Compliance Banner (Protects against MoIT penalty before registration) */}
      {!liveBillingEnvEnabled && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/45 bg-emerald-950/30 px-4 py-3 text-xs text-emerald-100">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <div className="space-y-0.5">
              <div className="font-bold text-emerald-300">
                Chế độ Cộng đồng Miễn phí — Tạm đóng thanh toán công khai
              </div>
              <p className="text-[11px] leading-relaxed text-emerald-100/90">
                Cây Tri thức và ngân hàng bài tập đang mở miễn phí 100% phục vụ cộng đồng học sinh.
                Chức năng đặt mua gói dịch vụ trực tuyến tạm đóng để hoàn tất thủ tục pháp lý (Thông
                báo Website TMĐT với Bộ Công Thương &amp; cấu hình hóa đơn điện tử chuẩn Nghị định
                68/2026, 141/2026).
              </p>
            </div>
          </div>

          {effectiveIsAdmin && (
            <button
              type="button"
              onClick={() => setAdminTestCheckout((v) => !v)}
              className={
                'shrink-0 rounded-lg border px-3 py-1.5 text-[11px] font-bold transition ' +
                (adminTestCheckout
                  ? 'border-amber-400 bg-amber-400 text-[#0B1320]'
                  : 'border-emerald-400/60 bg-[#0B1320] text-emerald-200 hover:border-emerald-300')
              }
            >
              {adminTestCheckout
                ? 'Đang bật Kiểm thử VietQR (Admin)'
                : 'Bật Kiểm thử VietQR (chỉ Admin)'}
            </button>
          )}
        </div>
      )}

      {notice && (
        <div className="al-label rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-4 py-2.5 text-emerald-200">
          {notice}
        </div>
      )}

      {/* Transparent 1-Way Star Economy Guide (Always First & Welcoming for Students) */}
      <section className="grid gap-4 rounded-xl border border-[#24324A] bg-[#131D2E] p-4 lg:grid-cols-2">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
            <Sparkles className="h-4 w-4" />
            <span>Học Cây Tri thức — Tích Sao miễn phí (tối đa {STAR_DAILY_EARN_CAP} Sao/ngày)</span>
          </div>
          <p className="text-xs text-[#94A3B8]">
            Tài khoản mới nhận sẵn <strong className="text-[#E6C24A]">{STAR_WELCOME_BONUS} Sao</strong>{' '}
            khởi đầu. Ví Sao là sổ cái một chiều (không quy đổi ngược ra tiền mặt), thưởng trực tiếp
            khi bạn hoàn thành chặng học thật:
          </p>
          <div className="space-y-1.5">
            {STAR_EARN_RULES.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2 text-xs"
              >
                <div>
                  <div className="font-semibold text-white">{r.actionVi}</div>
                  <div className="text-[11px] text-[#94A3B8]">{r.noteVi}</div>
                </div>
                <span className="shrink-0 font-mono font-bold text-emerald-300">+{r.delta} ★</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-300">
            <Coins className="h-4 w-4" />
            <span>Dùng Sao đổi tiện ích AI &amp; Lộ trình 3 Vai trò minh bạch</span>
          </div>
          <div className="space-y-1.5">
            {STAR_SPEND_RULES.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2 text-xs"
              >
                <div>
                  <div className="font-semibold text-white">{r.actionVi}</div>
                  <div className="text-[11px] text-[#94A3B8]">{r.noteVi}</div>
                </div>
                <span className="shrink-0 font-mono font-bold text-amber-300">{r.delta} ★</span>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-[#E6C24A]/30 bg-[#0B1320] p-3 text-[11px] leading-relaxed text-[#CBD5E1]">
            <strong className="text-[#E6C24A]">3 Vai trò rõ ràng:</strong> (1) <strong>Học sinh</strong>{' '}
            học miễn phí 100% Cây Tri thức &amp; tích Sao; (2) <strong>Giáo viên</strong> dùng gói công
            cụ phần mềm Xưởng Khảo thí (OCR LaTeX, lưu kho câu hỏi, ma trận đề); (3){' '}
            <strong>Giảng viên mở Workshop</strong> (Giai đoạn 2, xác minh bằng cấp sư phạm &amp;
            tuân thủ Thông tư 29).
          </div>
        </div>
      </section>

      {/* Plans & Checkout Section (Hidden in Student Preview unless live billing enabled) */}
      {!isStudentPreview && (
        <>
          {!isGuest && canCreateCheckout && (
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#24324A] bg-[#131D2E] px-4 py-2.5">
              <label className="al-label flex cursor-pointer items-center gap-2 text-[#F1ECE1]">
                <input
                  type="checkbox"
                  checked={invoiceRequested}
                  onChange={(e) => setInvoiceRequested(e.target.checked)}
                  className="h-4 w-4 accent-[#E6C24A]"
                />
                <span>Yêu cầu xuất hóa đơn điện tử</span>
              </label>
              {invoiceRequested && (
                <input
                  type="text"
                  value={buyerTaxCode}
                  onChange={(e) => setBuyerTaxCode(e.target.value)}
                  placeholder="Mã số thuế đơn vị / cá nhân..."
                  className="al-label rounded-md border border-[#33486B] bg-[#0B1320] px-3 py-1 text-[#F1ECE1] outline-none focus:border-[#E6C24A]"
                />
              )}
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-3">
            {plans.map((plan) => {
              const features = locale === 'vi' ? plan.features_vi : plan.features_en;
              const isBusy = busyPlan === plan.code;
              const existingPending = findReusablePendingOrder(
                transactions,
                plan.id,
                plan.code,
                Date.now(),
                15
              );

              return (
                <article
                  key={plan.code}
                  className="flex flex-col justify-between space-y-4 rounded-xl border border-[#2E4161] bg-[#131D2E] p-5"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="al-label uppercase tracking-wider text-[#38A3C7]">
                        +{plan.credits_granted} Credits · {plan.duration_days}d
                      </span>
                      <CreditCard className="h-4 w-4 text-[#E6C24A]" />
                    </div>
                    <h2 className="al-body font-bold text-[#F1ECE1]">
                      {locale === 'vi' ? plan.name_vi : plan.name_en}
                    </h2>
                    <div className="text-2xl font-bold text-[#E6C24A]">
                      {canCreateCheckout
                        ? plan.price_vnd.toLocaleString('vi-VN') + 'đ'
                        : 'Dự kiến · Đang mở miễn phí'}
                    </div>
                    <ul className="space-y-1.5 pt-1">
                      {features.map((f, i) => (
                        <li key={i} className="al-label flex items-start gap-1.5 text-[#C7D4E6]">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E6C24A]" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {!canCreateCheckout ? (
                    <div className="flex items-center justify-center gap-1.5 rounded-lg border border-[#24324A] bg-[#0B1320] py-2 text-xs font-semibold text-[#94A3B8]">
                      <Lock className="h-3.5 w-3.5" />
                      <span>Tạm đóng chờ xác nhận Bộ Công Thương</span>
                    </div>
                  ) : isGuest ? (
                    <Link
                      href="/login?next=/billing"
                      className="al-label block w-full rounded-lg border border-[#E6C24A] bg-[#0B1320] py-2 text-center font-semibold text-[#E6C24A] hover:bg-[#E6C24A] hover:text-[#0B1320]"
                    >
                      {t('ui.login')}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      disabled={busyPlan !== null}
                      onClick={() => handleCreateOrder(plan)}
                      className="al-label inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#E6C24A] py-2 font-bold text-[#0B1320] hover:bg-[#F3D35E] disabled:opacity-50"
                    >
                      {isBusy ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>{t('billing8.creatingOrder')}</span>
                        </>
                      ) : existingPending ? (
                        <>
                          <QrCode className="h-4 w-4" />
                          <span>Mở lại mã VietQR đơn chờ</span>
                        </>
                      ) : (
                        <span>{t('billing8.selectPlanBtn')}</span>
                      )}
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        </>
      )}

      {/* VietQR Modal (Centered Popup — Immediate Visual Feedback, Prevents Double Clicks) */}
      {activeOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          onClick={() => setActiveOrder(null)}
        >
          <div
            className="relative w-full max-w-lg space-y-4 rounded-2xl border border-[#E6C24A]/60 bg-[#131D2E] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#24324A] pb-3">
              <div>
                <h3 className="text-base font-bold text-[#E6C24A]">
                  {t('billing8.orderReadyTitle')}
                </h3>
                <p className="text-[11px] text-[#94A3B8]">
                  Quét mã VietQR bằng ứng dụng ngân hàng — hiệu lực trong 15 phút.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveOrder(null)}
                className="rounded-lg border border-[#24324A] bg-[#0B1320] p-1.5 text-[#94A3B8] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid items-center gap-4 sm:grid-cols-[190px_1fr]">
              <div className="rounded-xl border border-[#24324A] bg-[#0B1320] p-2.5 text-center">
                {orderQrUrl ? (
                  <img
                    src={orderQrUrl}
                    alt={activeOrder.provider_tx_id}
                    className="mx-auto h-44 w-44 rounded bg-white object-contain p-1.5"
                  />
                ) : (
                  <p className="al-label py-12">VietQR</p>
                )}
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="rounded-lg border border-[#24324A] bg-[#0B1320] p-2.5">
                  <div className="text-[10px] text-[#94A3B8]">{t('billing8.orderCodeLabel')}</div>
                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-bold text-white">
                      {activeOrder.provider_tx_id}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyOrderCode(activeOrder.provider_tx_id)}
                      className="inline-flex items-center gap-1 rounded border border-[#E6C24A]/50 bg-[#131D2E] px-2 py-0.5 text-[10px] font-semibold text-[#E6C24A]"
                    >
                      <Copy className="h-3 w-3" />
                      <span>{copiedCode ? 'Đã chép' : 'Sao chép'}</span>
                    </button>
                  </div>
                </div>

                <div className="rounded-lg border border-[#24324A] bg-[#0B1320] p-2.5">
                  <div className="text-[10px] text-[#94A3B8]">{t('billing8.amountLabel')}</div>
                  <div className="mt-0.5 text-lg font-bold text-[#E6C24A]">
                    {activeOrder.amount_vnd.toLocaleString('vi-VN')}đ
                  </div>
                </div>

                {effectiveIsAdmin && (
                  <button
                    type="button"
                    disabled={confirmBusy}
                    onClick={() => handleSimulateWebhook(activeOrder)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#E6C24A] px-4 py-2 text-xs font-bold text-[#0B1320] hover:bg-[#F3D35E] disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{confirmBusy ? 'Đang đối soát...' : t('billing8.demoConfirmBtn')}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="al-label flex items-center gap-2 rounded-lg border border-[#2E4161] bg-[#0B1320] px-4 py-2.5 text-[#C7D4E6]">
        <ShieldCheck className="h-4 w-4 shrink-0 text-[#E6C24A]" />
        <span>{t('billing8.separateCoffeeNote')}</span>
      </div>

      {/* Receipt History (Hardcoded 7% Tax Removed -> 2026 Compliance Display + Reopen Pending QR) */}
      {!isGuest && (
        <div className="grid gap-4 lg:grid-cols-[1.45fr_1fr]">
          <section className="overflow-x-auto rounded-xl border border-[#2E4161] bg-[#131D2E] p-4">
            <div className="mb-3 flex items-center gap-2">
              <Receipt className="h-4 w-4 text-[#E6C24A]" />
              <h2 className="al-body font-semibold text-[#E6C24A]">
                {t('billing8.receiptsTitle')}
              </h2>
            </div>
            {transactions.length === 0 ? (
              <p className="al-label">{t('billing8.noReceipts')}</p>
            ) : (
              <table className="w-full min-w-[560px] text-left">
                <thead>
                  <tr className="border-b border-[#24324A] al-label text-[#E6C24A]">
                    <th className="py-2 pr-3">{t('billing8.colReceipt')}</th>
                    <th className="py-2 pr-3">{t('billing8.colPlan')}</th>
                    <th className="py-2 pr-3">{t('billing8.colAmount')}</th>
                    <th className="py-2 pr-3">Chế độ kê khai</th>
                    <th className="py-2">{t('billing8.colStatus')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#24324A]">
                  {transactions.map((tx) => {
                    const receipt =
                      tx.status === 'paid'
                        ? buildReceiptNumber(tx.provider_tx_id, tx.paid_at || tx.created_at)
                        : tx.provider_tx_id;
                    return (
                      <tr key={tx.id} className="al-label text-[#F1ECE1]">
                        <td className="py-2 pr-3 font-mono">{receipt}</td>
                        <td className="py-2 pr-3">{tx.plan_code ?? tx.plan_id.slice(0, 8)}</td>
                        <td className="py-2 pr-3 font-semibold text-[#E6C24A]">
                          {tx.amount_vnd.toLocaleString('vi-VN')}đ
                        </td>
                        <td className="py-2 pr-3 text-[11px] text-[#CBD5E1]">
                          {getTaxComplianceDisplay(tx)}
                        </td>
                        <td className="py-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={
                                tx.status === 'paid'
                                  ? 'rounded-full border border-emerald-500/40 bg-emerald-950/40 px-2 py-0.5 text-[11px] text-emerald-300'
                                  : 'rounded-full border border-amber-500/40 bg-amber-950/40 px-2 py-0.5 text-[11px] text-amber-300'
                              }
                            >
                              {tx.status}
                            </span>
                            {tx.status === 'pending' && canCreateCheckout && (
                              <button
                                type="button"
                                onClick={() => setActiveOrder(tx)}
                                className="inline-flex items-center gap-1 rounded border border-[#E6C24A]/50 bg-[#0B1320] px-2 py-0.5 text-[10px] font-semibold text-[#E6C24A] hover:border-[#E6C24A]"
                              >
                                <QrCode className="h-3 w-3" />
                                <span>Mở QR</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </section>

          <section className="space-y-2.5 rounded-xl border border-[#2E4161] bg-[#131D2E] p-4">
            <div className="flex items-center gap-2">
              <Coins className="h-4 w-4 text-[#E6C24A]" />
              <h2 className="al-body font-semibold text-[#E6C24A]">{t('billing8.ledgerTitle')}</h2>
            </div>
            {ledger.length === 0 ? (
              <p className="al-label">{t('billing8.noLedger')}</p>
            ) : (
              <div className="space-y-2">
                {ledger.map((row) => (
                  <div
                    key={row.id}
                    className="al-label flex items-center justify-between rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2"
                  >
                    <span className="truncate pr-2 text-[#F1ECE1]">{row.reason}</span>
                    <span className="font-mono font-bold text-emerald-400">
                      {row.delta >= 0 ? '+' + row.delta : row.delta}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
`
);

// ============================================================================
// 6. PATCH KnowledgeTreeHubClient.tsx (UNIFIED BREADCRUMB CHAPTER REVIEW + PRIORITY + ROLE PREVIEW)
// ============================================================================
{
    const rel = 'src/components/lyceum/KnowledgeTreeHubClient.tsx';
    let src = readClean(rel);

    // 6a. Import role preview constants
    if (!src.includes('ROLE_PREVIEW_EVENT')) {
        src = src.replace(
            `import {
  getLessonPracticeCounts,
  getRichChapterReviewPack,
  getRichLessonPracticePack,
} from '@/modules/knowledge-tree/adaptive-sprint-engine';`,
            `import {
  getLessonPracticeCounts,
  getRichChapterReviewPack,
  getRichLessonPracticePack,
} from '@/modules/knowledge-tree/adaptive-sprint-engine';
import {
  ROLE_PREVIEW_EVENT,
  ROLE_PREVIEW_STORAGE_KEY,
  type EffectivePreviewRole,
} from '@/modules/auth/role-view-config';`
        );
    }

    // 6b. Add CHAPTER_REVIEW_OPTION constant
    if (!src.includes('CHAPTER_REVIEW_OPTION')) {
        src = src.replace(
            "type ActivePane = 'method' | 'examples' | 'video' | 'practice' | 'end_practice';",
            "const CHAPTER_REVIEW_OPTION = '__chapter_review__';\ntype ActivePane = 'method' | 'examples' | 'video' | 'practice' | 'end_practice';"
        );
    }

    // 6c. Sync Admin previewRole inside KnowledgeTreeHubClient so Student/Teacher preview hides Biên soạn & Ctrl+V
    if (!src.includes('const [previewRole, setPreviewRole]')) {
        src = src.replace(
            '  const [editMode, setEditMode] = useState<boolean>(false);',
            `  const [editMode, setEditMode] = useState<boolean>(false);
  const [previewRole, setPreviewRole] = useState<EffectivePreviewRole>('admin');

  useEffect(() => {
    if (!isAdminEditor) return;
    const sync = () => {
      try {
        const saved = window.localStorage.getItem(ROLE_PREVIEW_STORAGE_KEY);
        if (saved === 'student' || saved === 'teacher' || saved === 'admin') {
          setPreviewRole(saved);
        }
      } catch {
        // Ignore storage errors
      }
    };
    const timer = window.setTimeout(sync, 0);
    const handler = (e: Event) => {
      const next = (e as CustomEvent<EffectivePreviewRole>).detail;
      if (next === 'student' || next === 'teacher' || next === 'admin') {
        setPreviewRole(next);
        if (next !== 'admin') setEditMode(false);
      }
    };
    window.addEventListener(ROLE_PREVIEW_EVENT, handler);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(ROLE_PREVIEW_EVENT, handler);
    };
  }, [isAdminEditor]);

  const effectiveAdminEditor = isAdminEditor && previewRole === 'admin';`
        );

        src = src.replace(
            '<QuestionMediaProvider canEdit={isAdminEditor} editMode={editMode} onToggleEditMode={() => setEditMode((v) => !v)}>',
            '<QuestionMediaProvider canEdit={effectiveAdminEditor} editMode={editMode && effectiveAdminEditor} onToggleEditMode={() => setEditMode((v) => !v)}>'
        );

        src = src.replace(
            '{isAdminEditor && (\n            <button\n              type="button"\n              onClick={() => setEditMode((v) => !v)}',
            '{effectiveAdminEditor && (\n            <button\n              type="button"\n              onClick={() => setEditMode((v) => !v)}'
        );
    }

    // 6d. Unify Lesson Breadcrumb Select: add ★ Ôn tập & Bài tập cuối Chương + Latest-Action-Wins when exiting Arena
    const oldSelectRegex = /\{activeChapter && activeLesson && \(\s*<select\s+aria-label="Chọn Bài học"[\s\S]*?<\/select>\s*\)\}/;
    if (oldSelectRegex.test(src)) {
        src = src.replace(
            oldSelectRegex,
            `{activeChapter && activeLesson && (
            <select
              aria-label="Chọn Bài học"
              value={
                activePeriod
                  ? ''
                  : chapterChallengeOpen
                    ? CHAPTER_REVIEW_OPTION
                    : activeLesson.id
              }
              onChange={(e) => {
                const val = e.target.value;
                if (!val) return;
                if (val === CHAPTER_REVIEW_OPTION) {
                  setActivePeriod(null);
                  setChapterChallengeOpen(true);
                  setUnitMenuOpen(false);
                  return;
                }
                const found = activeChapter.lessons.find((l) => l.id === val);
                if (found) handleSelectLesson(activeChapter.id, found);
              }}
              className={
                'max-w-[360px] flex-1 truncate rounded-lg border px-2.5 py-1.5 text-xs font-semibold focus:border-[#E6C24A] focus:outline-none ' +
                (activePeriod
                  ? 'border-[#24324A] bg-[#0B1320]/70 text-[#94A3B8] hover:text-white'
                  : chapterChallengeOpen
                    ? 'border-amber-400/70 bg-amber-950/35 text-amber-200'
                    : 'border-[#24324A] bg-[#0B1320] text-[#F1ECE1]')
              }
            >
              {activePeriod && (
                <option value="">— Chọn Bài học để thoát Đấu trường —</option>
              )}
              {activeChapter.lessons.map((ls) => (
                <option key={ls.id} value={ls.id}>
                  {ls.code}. {ls.title}
                </option>
              ))}
              <option value={CHAPTER_REVIEW_OPTION}>
                ★ Ôn tập &amp; Bài tập cuối {activeChapter.code}
                {activeChapterRichPack
                  ? ' (' +
                    activeChapterRichPack.mcqQuestions.length +
                    'TN · ' +
                    activeChapterRichPack.essayExercises.length +
                    'TL)'
                  : ''}
              </option>
            </select>
          )}`
        );
    }

    // 6e. Clean right-side Đấu trường Định kỳ button (no longer conflicts with chapterChallengeOpen!)
    src = src.replace(
        `(activePeriod || chapterChallengeOpen
                  ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                  : 'border-[#E6C24A]/55 bg-[#0B1320] text-[#E6C24A] hover:bg-[#1A2740]')`,
        `(activePeriod
                  ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                  : 'border-[#E6C24A]/55 bg-[#0B1320] text-[#E6C24A] hover:bg-[#1A2740]')`
    );

    src = src.replace(
        `{chapterChallengeOpen
                  ? 'Thử thách Chương'
                  : activeMilestone
                    ? activeMilestone.shortLabel
                    : 'Đấu trường Định kỳ'}`,
        `{activeMilestone ? 'Đấu trường: ' + activeMilestone.shortLabel : 'Đấu trường Định kỳ'}`
    );

    // 6f. Remove duplicate "Bài tập cuối Chương" entry from Đấu trường Định kỳ dropdown (it now lives cleanly inside Breadcrumb & Mục lục)
    const dupChBtnRegex = /\{activeChapter && \(\s*<button[\s\S]*?setChapterChallengeOpen\(true\);[\s\S]*?<\/button>\s*\)\}/;
    if (dupChBtnRegex.test(src)) {
        src = src.replace(dupChBtnRegex, '');
    }

    writeFile(rel, src);
}

// ============================================================================
// 7. VITEST UNIT TESTS FOR STEP 30 (ROLE NAV + STAR ECONOMY + ANTI-DUPLICATE QR)
// ============================================================================
writeFile(
    'tests/knowledge-tree/step30-nav-billing-roles.test.ts',
    String.raw`import { describe, expect, it } from 'vitest';
import {
  STAR_DAILY_EARN_CAP,
  STAR_EARN_RULES,
  STAR_SPEND_RULES,
  STAR_WELCOME_BONUS,
  getVisibleNavItemsForRole,
  resolveEffectiveRole,
} from '@/modules/auth/role-view-config';
import {
  findReusablePendingOrder,
  getTaxComplianceDisplay,
  type PaymentTransactionItem,
} from '@/modules/billing';

describe('Step 30 — Role-Separated Nav, One-Way Star Economy & Idempotent VietQR', () => {
  it('hides Exam Forge, Billing, and Olympus from Student navigation and puts Knowledge Tree first', () => {
    const studentNav = getVisibleNavItemsForRole('student');
    expect(studentNav.map((n) => n.id)).toEqual([
      'knowledge_tree',
      'realm',
      'journal',
      'agora',
    ]);

    const teacherNav = getVisibleNavItemsForRole('teacher');
    expect(teacherNav.map((n) => n.id)).toContain('lyceum');
    expect(teacherNav.map((n) => n.id)).toContain('billing');
    expect(teacherNav.map((n) => n.id)).not.toContain('olympus');

    const adminNav = getVisibleNavItemsForRole('admin');
    expect(adminNav.map((n) => n.id)).toContain('olympus');
    expect(adminNav.map((n) => n.id)).toContain('billing');
  });

  it('allows only Admin to switch effective preview roles safely', () => {
    expect(resolveEffectiveRole('admin', 'student')).toBe('student');
    expect(resolveEffectiveRole('admin', 'teacher')).toBe('teacher');
    expect(resolveEffectiveRole('student', 'admin')).toBe('student');
    expect(resolveEffectiveRole('teacher', 'admin')).toBe('teacher');
  });

  it('defines balanced one-way Star Economy rules (welcome gift, earn cap, AI spend)', () => {
    expect(STAR_WELCOME_BONUS).toBe(30);
    expect(STAR_DAILY_EARN_CAP).toBe(30);
    expect(STAR_EARN_RULES.every((r) => r.delta > 0)).toBe(true);
    expect(STAR_SPEND_RULES.every((r) => r.delta < 0)).toBe(true);
  });

  it('reuses recent pending VietQR order within 15 minutes to prevent duplicate rows', () => {
    const now = Date.parse('2026-12-13T14:10:00Z');
    const txs: PaymentTransactionItem[] = [
      {
        id: 'tx-old',
        user_id: 'u1',
        plan_id: 'plan-100',
        plan_code: 'credits_100',
        provider_tx_id: 'ALSVCCREDIT111111',
        amount_vnd: 49000,
        vat_included: true,
        invoice_requested: false,
        buyer_tax_code: null,
        status: 'pending',
        paid_at: null,
        created_at: '2026-12-13T13:30:00Z', // 40 mins ago -> expired
      },
      {
        id: 'tx-fresh',
        user_id: 'u1',
        plan_id: 'plan-100',
        plan_code: 'credits_100',
        provider_tx_id: 'ALSVCCREDIT222222',
        amount_vnd: 49000,
        vat_included: true,
        invoice_requested: false,
        buyer_tax_code: null,
        status: 'pending',
        paid_at: null,
        created_at: '2026-12-13T14:04:00Z', // 6 mins ago -> reusable
      },
    ];

    const found = findReusablePendingOrder(txs, 'plan-100', 'credits_100', now, 15);
    expect(found?.id).toBe('tx-fresh');

    const otherPlan = findReusablePendingOrder(txs, 'plan-pro', 'educator_pro', now, 15);
    expect(otherPlan).toBeNull();
  });

  it('displays 2026 tax compliance status without hardcoded 7% lump-sum numbers', () => {
    expect(getTaxComplianceDisplay({ status: 'pending', invoice_requested: false })).toBe(
      'Chờ đối soát'
    );
    expect(getTaxComplianceDisplay({ status: 'paid', invoice_requested: true })).toContain('2026');
    expect(getTaxComplianceDisplay({ status: 'paid', invoice_requested: false })).not.toContain(
      '7%'
    );
  });
});
`
);

console.log('\n=== HOAN TAT STEP 30 (BREADCRUMB CUOI CHUONG + BILLING MODAL CHONG TRUNG + PHAN TACH 3 VAI TRO & VI SAO) ===');