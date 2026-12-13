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

function replaceOrThrow(src, target, replacement, label) {
    if (!src.includes(target)) {
        throw new Error('[PATCH FAIL] Khong tim thay doan neo: ' + label);
    }
    return src.replace(target, replacement);
}

// ============================================================================
// 1. PURE STUDENT PROFILE, 48H GRACE PERIOD & STAR-UNLOCK ENGINE
// ============================================================================
writeFile(
    'src/modules/student/student-profile-engine.ts',
    String.raw`import {
  STAR_DAILY_EARN_CAP,
  STAR_WELCOME_BONUS,
} from '@/modules/auth/role-view-config';

export type GreekAvatarId = 'athena' | 'owl' | 'apollo' | 'pegasus' | 'laurel' | 'lyre';
export type AgeBracket = 'under_16' | '16_plus';

export interface GreekAvatarOption {
  id: GreekAvatarId;
  nameVi: string;
  taglineVi: string;
}

export interface GradeChangeRequest {
  requestedGrade: string;
  reason: string;
  createdAtMs: number;
}

export interface StudentOnboardingProfile {
  nickname: string;
  primaryGrade: string;
  ageBracket: AgeBracket;
  avatarId: GreekAvatarId;
  aliasCode: string;
  onboardedAtMs: number;
  freeGraceChangeUsed: boolean;
  lastGradeChangedAtMs: number | null;
  unlockedSecondaryGrades: string[];
  pendingGradeChangeRequest: GradeChangeRequest | null;
  completedPracticeCount: number;
}

export interface StarWalletHistoryItem {
  id: string;
  delta: number;
  label: string;
  atMs: number;
}

export interface StudentStarWalletState {
  balance: number;
  earnedTodayDate: string;
  earnedTodayAmount: number;
  rewardedEventIds: string[];
  history: StarWalletHistoryItem[];
}

export interface GradeChangeEligibility {
  allowed: boolean;
  mode: 'grace_48h' | 'cooldown_expired' | 'locked';
  remainingGraceHours: number;
  remainingCooldownDays: number;
  reasonVi: string;
}

export const STUDENT_PROFILE_STORAGE_KEY = 'aurelia_student_profile_v1';
export const STUDENT_WALLET_STORAGE_KEY = 'aurelia_student_star_wallet_v1';
export const STUDENT_WALLET_EVENT = 'aurelia:student-wallet-sync';
export const SESSION_SYNC_EVENT = 'aurelia:session-sync';
export const SESSION_SYNC_REQUEST_EVENT = 'aurelia:request-session-sync';

export const SECONDARY_GRADE_UNLOCK_COST = 50;
export const GRACE_PERIOD_HOURS = 48;
export const GRADE_CHANGE_COOLDOWN_DAYS = 90;

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

export const GREEK_AVATARS: GreekAvatarOption[] = [
  { id: 'athena', nameVi: 'Mũ Athena', taglineVi: 'Trí tuệ & chiến lược' },
  { id: 'owl', nameVi: 'Cú Đêm Lyceum', taglineVi: 'Tư duy sắc bén' },
  { id: 'apollo', nameVi: 'Ánh dương Apollo', taglineVi: 'Khai sáng tri thức' },
  { id: 'pegasus', nameVi: 'Ngựa cánh Pegasus', taglineVi: 'Bứt tốc mục tiêu' },
  { id: 'laurel', nameVi: 'Vòng Nguyệt quế', taglineVi: 'Kiên trì chinh phục' },
  { id: 'lyre', nameVi: 'Đàn Lyre', taglineVi: 'Cân bằng & sáng tạo' },
];

export function getNowTimestampMs(): number {
  return Date.now();
}

export function formatUtcDayKey(nowMs: number): string {
  return new Date(nowMs).toISOString().slice(0, 10);
}

export function formatGradeLabel(gradeCode: string): string {
  return gradeCode === 'uni' ? 'Đại học' : 'Lớp ' + gradeCode;
}

export function generateUnder16Alias(
  avatarId: GreekAvatarId,
  nickname: string,
  seedMs: number
): string {
  const prefixMap: Record<GreekAvatarId, string> = {
    athena: 'ATHENA',
    owl: 'LYCEUM',
    apollo: 'APOLLO',
    pegasus: 'PEGASUS',
    laurel: 'LAUREL',
    lyre: 'ORPHEUS',
  };
  let hash = Math.abs(seedMs % 9000);
  for (let i = 0; i < nickname.length; i++) {
    hash = (hash * 31 + nickname.charCodeAt(i)) % 9000;
  }
  const num = 1000 + hash;
  return prefixMap[avatarId] + '-' + String(num);
}

export function createInitialStudentProfile(
  input: {
    nickname: string;
    primaryGrade: string;
    ageBracket: AgeBracket;
    avatarId: GreekAvatarId;
  },
  nowMs: number
): StudentOnboardingProfile {
  const cleanName = input.nickname.trim().slice(0, 32) || 'Học viên Aurelia';
  return {
    nickname: cleanName,
    primaryGrade: input.primaryGrade || '12',
    ageBracket: input.ageBracket,
    avatarId: input.avatarId,
    aliasCode: generateUnder16Alias(input.avatarId, cleanName, nowMs),
    onboardedAtMs: nowMs,
    freeGraceChangeUsed: false,
    lastGradeChangedAtMs: null,
    unlockedSecondaryGrades: [],
    pendingGradeChangeRequest: null,
    completedPracticeCount: 0,
  };
}

export function createInitialStarWallet(
  initialBalance: number,
  nowMs: number
): StudentStarWalletState {
  const startStars = Math.max(STAR_WELCOME_BONUS, Math.max(0, Math.round(initialBalance)));
  return {
    balance: startStars,
    earnedTodayDate: formatUtcDayKey(nowMs),
    earnedTodayAmount: 0,
    rewardedEventIds: [],
    history: [
      {
        id: 'welcome-bonus',
        delta: startStars,
        label: 'Quà khởi đầu tài khoản Học sinh',
        atMs: nowMs,
      },
    ],
  };
}

export function canAccessGrade(
  profile: StudentOnboardingProfile,
  gradeCode: string
): boolean {
  if (gradeCode === profile.primaryGrade) return true;
  return profile.unlockedSecondaryGrades.includes(gradeCode);
}

export function evaluateGradeChangeEligibility(
  profile: StudentOnboardingProfile,
  nowMs: number
): GradeChangeEligibility {
  const elapsedSinceOnboard = Math.max(0, nowMs - profile.onboardedAtMs);
  const graceWindowMs = GRACE_PERIOD_HOURS * HOUR_MS;

  // Layer 1: 48h grace period (or 0 completed exercises) -> 1 free misclick correction
  if (!profile.freeGraceChangeUsed) {
    if (elapsedSinceOnboard <= graceWindowMs) {
      const remainingGraceHours = Math.max(
        1,
        Math.ceil((graceWindowMs - elapsedSinceOnboard) / HOUR_MS)
      );
      return {
        allowed: true,
        mode: 'grace_48h',
        remainingGraceHours,
        remainingCooldownDays: 0,
        reasonVi:
          'Đang trong cửa sổ ân hạn 48 giờ (còn khoảng ' +
          remainingGraceHours +
          ' giờ) — được đổi miễn phí 1 lần nếu chọn nhầm lớp.',
      };
    }
    if (profile.completedPracticeCount === 0) {
      return {
        allowed: true,
        mode: 'grace_48h',
        remainingGraceHours: 0,
        remainingCooldownDays: 0,
        reasonVi:
          'Bạn chưa hoàn thành bài luyện tập nào — vẫn được đổi miễn phí 1 lần để chọn đúng khối lớp.',
      };
    }
  }

  // Layer 2: 90-day academic cycle lock
  const anchorMs = profile.lastGradeChangedAtMs ?? profile.onboardedAtMs;
  const elapsedSinceChange = Math.max(0, nowMs - anchorMs);
  const cooldownMs = GRADE_CHANGE_COOLDOWN_DAYS * DAY_MS;

  if (elapsedSinceChange >= cooldownMs) {
    return {
      allowed: true,
      mode: 'cooldown_expired',
      remainingGraceHours: 0,
      remainingCooldownDays: 0,
      reasonVi: 'Đã đủ chu kỳ 90 ngày — bạn có thể cập nhật lên khối lớp mới.',
    };
  }

  const remainingCooldownDays = Math.max(
    1,
    Math.ceil((cooldownMs - elapsedSinceChange) / DAY_MS)
  );
  return {
    allowed: false,
    mode: 'locked',
    remainingGraceHours: 0,
    remainingCooldownDays,
    reasonVi:
      'Đã hết quyền đổi lớp miễn phí (còn ' +
      remainingCooldownDays +
      ' ngày trong chu kỳ 90 ngày). Nếu vẫn cần chỉnh sửa, hãy gửi yêu cầu duyệt tới Admin hoặc mở khối phụ bằng Ví Sao.',
  };
}

export function applyPrimaryGradeChange(
  profile: StudentOnboardingProfile,
  nextGradeCode: string,
  nowMs: number
): { ok: boolean; nextProfile: StudentOnboardingProfile; error?: string } {
  if (nextGradeCode === profile.primaryGrade) {
    return { ok: false, nextProfile: profile, error: 'Bạn đang ở đúng khối lớp này.' };
  }
  const check = evaluateGradeChangeEligibility(profile, nowMs);
  if (!check.allowed) {
    return { ok: false, nextProfile: profile, error: check.reasonVi };
  }

  // Preserve secondary unlocks cleanly (remove new primaryGrade if it was previously secondary)
  const nextSecondary = profile.unlockedSecondaryGrades.filter((g) => g !== nextGradeCode);

  return {
    ok: true,
    nextProfile: {
      ...profile,
      primaryGrade: nextGradeCode,
      freeGraceChangeUsed:
        check.mode === 'grace_48h' ? true : profile.freeGraceChangeUsed,
      lastGradeChangedAtMs: nowMs,
      unlockedSecondaryGrades: nextSecondary,
      pendingGradeChangeRequest: null,
    },
  };
}

export function submitAdminGradeChangeRequest(
  profile: StudentOnboardingProfile,
  requestedGrade: string,
  reason: string,
  nowMs: number
): StudentOnboardingProfile {
  return {
    ...profile,
    pendingGradeChangeRequest: {
      requestedGrade,
      reason: reason.trim() || 'Chọn nhầm khối lớp khi tạo hồ sơ.',
      createdAtMs: nowMs,
    },
  };
}

export function unlockSecondaryGradeWithStars(
  profile: StudentOnboardingProfile,
  wallet: StudentStarWalletState,
  targetGradeCode: string,
  nowMs: number
): {
  ok: boolean;
  nextProfile: StudentOnboardingProfile;
  nextWallet: StudentStarWalletState;
  error?: string;
} {
  if (canAccessGrade(profile, targetGradeCode)) {
    return {
      ok: true,
      nextProfile: profile,
      nextWallet: wallet,
    };
  }

  if (wallet.balance < SECONDARY_GRADE_UNLOCK_COST) {
    const missing = SECONDARY_GRADE_UNLOCK_COST - wallet.balance;
    return {
      ok: false,
      nextProfile: profile,
      nextWallet: wallet,
      error:
        'Cần ' +
        SECONDARY_GRADE_UNLOCK_COST +
        ' Sao để mở ' +
        formatGradeLabel(targetGradeCode) +
        ' (bạn còn thiếu ' +
        missing +
        ' Sao — hãy hoàn thành thêm bài Thử sức để tích Sao miễn phí).',
    };
  }

  const nextProfile: StudentOnboardingProfile = {
    ...profile,
    unlockedSecondaryGrades: [...profile.unlockedSecondaryGrades, targetGradeCode],
  };

  const nextWallet: StudentStarWalletState = {
    ...wallet,
    balance: wallet.balance - SECONDARY_GRADE_UNLOCK_COST,
    history: [
      {
        id: 'unlock-grade-' + targetGradeCode + '-' + nowMs,
        delta: -SECONDARY_GRADE_UNLOCK_COST,
        label: 'Mở khóa khối phụ: ' + formatGradeLabel(targetGradeCode),
        atMs: nowMs,
      },
      ...wallet.history,
    ].slice(0, 30),
  };

  return { ok: true, nextProfile, nextWallet };
}

export function awardStudyStars(
  wallet: StudentStarWalletState,
  eventId: string,
  amount: number,
  label: string,
  nowMs: number
): { nextWallet: StudentStarWalletState; granted: number; capped: boolean } {
  if (amount <= 0 || wallet.rewardedEventIds.includes(eventId)) {
    return { nextWallet: wallet, granted: 0, capped: false };
  }

  const today = formatUtcDayKey(nowMs);
  const earnedSoFar = wallet.earnedTodayDate === today ? wallet.earnedTodayAmount : 0;
  const remainingCap = Math.max(0, STAR_DAILY_EARN_CAP - earnedSoFar);

  if (remainingCap <= 0) {
    return { nextWallet: wallet, granted: 0, capped: true };
  }

  const granted = Math.min(amount, remainingCap);
  const nextWallet: StudentStarWalletState = {
    balance: wallet.balance + granted,
    earnedTodayDate: today,
    earnedTodayAmount: earnedSoFar + granted,
    rewardedEventIds: [...wallet.rewardedEventIds, eventId],
    history: [
      {
        id: 'earn-' + eventId,
        delta: granted,
        label,
        atMs: nowMs,
      },
      ...wallet.history,
    ].slice(0, 30),
  };

  return { nextWallet, granted, capped: granted < amount };
}
`
);

// ============================================================================
// 2. GREEK MYTHOLOGY SVG AVATARS (ZERO PHOTO UPLOAD FOR UNDER-16 SAFETY)
// ============================================================================
writeFile(
    'src/components/student/GreekAvatarIcon.tsx',
    String.raw`'use client';

import React from 'react';
import type { GreekAvatarId } from '@/modules/student/student-profile-engine';

export function GreekAvatarIcon({
  avatarId,
  className = 'h-6 w-6',
}: {
  avatarId: GreekAvatarId;
  className?: string;
}) {
  switch (avatarId) {
    case 'athena':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={className}>
          <path d="M5 13a7 7 0 0 1 14 0v4.5a1.5 1.5 0 0 1-1.5 1.5H15v-4l-3 1.5L9 15v4H6.5A1.5 1.5 0 0 1 5 17.5V13Z" strokeLinejoin="round" />
          <path d="M12 6V3.5C15.5 3.5 18 5.2 19 8" strokeLinecap="round" />
        </svg>
      );
    case 'owl':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={className}>
          <path d="M6 7.5 4.5 5l4 1.2a7 7 0 0 1 7 0L19.5 5 18 7.5v7.5a6 6 0 0 1-12 0V7.5Z" strokeLinejoin="round" />
          <circle cx="9.2" cy="11" r="1.7" />
          <circle cx="14.8" cy="11" r="1.7" />
          <path d="m11 13.5 1 1.4 1-1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'apollo':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={className}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6" strokeLinecap="round" />
        </svg>
      );
    case 'pegasus':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={className}>
          <path d="M4 17c3.5-1 6.5-3.5 8.5-7.5 2-4 5-5.5 7.5-5.5-1 3.5-2.8 6.5-6 8.5 1.8.2 3.3.8 4.5 1.8-2.5 1.5-5.5 2-8.5 1.7-2 .8-4 1.2-6 1Z" strokeLinejoin="round" />
          <path d="M9.5 13.5 14 9" strokeLinecap="round" />
        </svg>
      );
    case 'laurel':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={className}>
          <path d="M8 19c-3.5-2.2-5-5.8-4-10.5 1.7 1.4 3 3.2 3.5 5.4" strokeLinecap="round" />
          <path d="M16 19c3.5-2.2 5-5.8 4-10.5-1.7 1.4-3 3.2-3.5 5.4" strokeLinecap="round" />
          <path d="M7.5 19.5c2.8 1 6.2 1 9 0" strokeLinecap="round" />
          <circle cx="12" cy="10.5" r="2.2" />
        </svg>
      );
    case 'lyre':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={className}>
          <path d="M7 5c-1.5 2.5-1.5 6.5 1 9.5V19h8v-4.5c2.5-3 2.5-7 1-9.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M7 6.5h10M10 6.5V16M12 6.5V16M14 6.5V16M6.5 19h11" strokeLinecap="round" />
        </svg>
      );
  }
}
`
);

// ============================================================================
// 3. 15-SECOND STUDENT ONBOARDING WELCOME MODAL
// ============================================================================
writeFile(
    'src/components/student/StudentOnboardingModal.tsx',
    String.raw`'use client';

import React, { useState } from 'react';
import { ShieldCheck, Sparkles, Star } from 'lucide-react';
import { EDUCATION_STAGES } from '@/modules/knowledge-tree/learning-path-engine';
import {
  GREEK_AVATARS,
  SECONDARY_GRADE_UNLOCK_COST,
  createInitialStudentProfile,
  getNowTimestampMs,
  type AgeBracket,
  type GreekAvatarId,
  type StudentOnboardingProfile,
} from '@/modules/student/student-profile-engine';
import { STAR_WELCOME_BONUS } from '@/modules/auth/role-view-config';
import { GreekAvatarIcon } from '@/components/student/GreekAvatarIcon';

interface Props {
  defaultName: string;
  onComplete: (profile: StudentOnboardingProfile) => void;
}

export function StudentOnboardingModal({ defaultName, onComplete }: Props) {
  const cleanedDefault = defaultName.replace(/\s*\(.*?\)\s*/g, '').trim() || 'Minh Anh';
  const [nickname, setNickname] = useState<string>(cleanedDefault);
  const [primaryGrade, setPrimaryGrade] = useState<string>('12');
  const [ageBracket, setAgeBracket] = useState<AgeBracket>('under_16');
  const [avatarId, setAvatarId] = useState<GreekAvatarId>('athena');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const profile = createInitialStudentProfile(
      {
        nickname,
        primaryGrade,
        ageBracket,
        avatarId,
      },
      getNowTimestampMs()
    );
    onComplete(profile);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
      <form
        onSubmit={handleSubmit}
        className="al-scrollbar max-h-[92vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-2xl border border-[#E6C24A]/60 bg-[#0B1320] p-5 text-[#F1ECE1] shadow-2xl"
      >
        <div className="space-y-1 border-b border-[#24324A] pb-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E6C24A]">
            <Sparkles className="h-4 w-4" />
            <span>Chào mừng đến với Aurelia Lyceum (15 giây khởi động)</span>
          </div>
          <h2 className="text-lg font-bold text-white">
            Thiết lập nhanh lộ trình học tập của bạn
          </h2>
          <p className="text-xs text-[#94A3B8]">
            Không yêu cầu số điện thoại, địa chỉ hay tên trường — chỉ chọn đúng khối lớp để vào học
            liền.
          </p>
        </div>

        {/* Step 1: Nickname */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[#E6C24A]">
            1. Tên gọi / Biệt danh của bạn
          </label>
          <input
            type="text"
            required
            maxLength={32}
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="Ví dụ: Minh Anh, Gia Huy..."
            className="w-full rounded-xl border border-[#24324A] bg-[#131D2E] px-3.5 py-2 text-sm text-white placeholder:text-[#64748B] focus:border-[#E6C24A] focus:outline-none"
          />
        </div>

        {/* Step 2: Primary Grade 1-Tap Grid */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#E6C24A]">
              2. Khối lớp chính bạn đang học
            </span>
            <span className="text-[11px] text-[#94A3B8]">
              Bấm nhầm? Có 48 giờ ân hạn đổi miễn phí 1 lần
            </span>
          </div>

          <div className="space-y-2 rounded-xl border border-[#24324A] bg-[#131D2E]/85 p-3">
            {EDUCATION_STAGES.map((stage) => (
              <div key={stage.id} className="flex flex-wrap items-center gap-1.5">
                <span className="w-28 shrink-0 text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                  {stage.label.split(' ')[0]} {stage.label.split(' ')[1]}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {stage.grades.map((gCode) => {
                    const active = primaryGrade === gCode;
                    return (
                      <button
                        key={gCode}
                        type="button"
                        onClick={() => setPrimaryGrade(gCode)}
                        className={
                          'rounded-lg border px-2.5 py-1 text-xs font-bold transition ' +
                          (active
                            ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                            : 'border-[#24324A] bg-[#0B1320] text-[#F1ECE1] hover:border-[#E6C24A]/60')
                        }
                      >
                        {gCode === 'uni' ? 'Đại học' : 'Lớp ' + gCode}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Step 3: Age Privacy Bracket + Greek Mythology Avatar */}
        <div className="space-y-2.5">
          <div className="text-xs font-bold text-[#E6C24A]">
            3. Nhóm tuổi (Bảo vệ dữ liệu cá nhân) &amp; Avatar Thần thoại
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setAgeBracket('under_16')}
              className={
                'rounded-xl border px-3 py-2 text-left text-xs transition ' +
                (ageBracket === 'under_16'
                  ? 'border-emerald-400 bg-emerald-950/40 text-emerald-100'
                  : 'border-[#24324A] bg-[#131D2E] text-[#CBD5E1]')
              }
            >
              <div className="font-bold">Dưới 16 tuổi</div>
              <div className="mt-0.5 text-[10px] opacity-85">
                Dùng mã bí danh công khai &amp; Avatar Hy Lạp
              </div>
            </button>

            <button
              type="button"
              onClick={() => setAgeBracket('16_plus')}
              className={
                'rounded-xl border px-3 py-2 text-left text-xs transition ' +
                (ageBracket === '16_plus'
                  ? 'border-sky-400 bg-sky-950/40 text-sky-100'
                  : 'border-[#24324A] bg-[#131D2E] text-[#CBD5E1]')
              }
            >
              <div className="font-bold">Từ 16 tuổi trở lên</div>
              <div className="mt-0.5 text-[10px] opacity-85">
                Tự quản lý hồ sơ học tập &amp; biệt danh
              </div>
            </button>
          </div>

          {ageBracket === 'under_16' && (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-500/35 bg-emerald-950/25 px-3 py-2 text-[11px] text-emerald-200">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>
                Chế độ bảo vệ học sinh dưới 16 tuổi (Nghị định 13/2023/NĐ-CP): Hệ thống tự cấp mã bí
                danh ẩn tên thật trên Quảng trường và chỉ dùng biểu tượng Thần thoại thay ảnh chân
                dung.
              </span>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {GREEK_AVATARS.map((av) => {
              const active = avatarId === av.id;
              return (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => setAvatarId(av.id)}
                  className={
                    'flex flex-col items-center gap-1 rounded-xl border p-2 text-center transition ' +
                    (active
                      ? 'border-[#E6C24A] bg-[#E6C24A]/20 text-[#E6C24A]'
                      : 'border-[#24324A] bg-[#131D2E] text-[#CBD5E1] hover:border-[#E6C24A]/50')
                  }
                >
                  <GreekAvatarIcon avatarId={av.id} className="h-6 w-6" />
                  <span className="text-[10px] font-semibold leading-tight">{av.nameVi}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Value Note + Submit */}
        <div className="space-y-3 border-t border-[#24324A] pt-3">
          <p className="text-[11px] leading-relaxed text-[#94A3B8]">
            Khối lớp chính của bạn mở sẵn ngay lập tức. Khi cần ôn nền khối dưới hoặc học vượt khối
            trên, bạn dùng <strong className="text-[#E6C24A]">Ví Sao ({SECONDARY_GRADE_UNLOCK_COST} ★/khối)</strong>{' '}
            tích lũy được từ việc hoàn thành bài học.
          </p>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#E6C24A] px-5 py-2.5 text-sm font-bold text-[#0B1320] transition hover:brightness-105"
          >
            <Star className="h-4 w-4 fill-current" />
            <span>Vào học ngay (+{STAR_WELCOME_BONUS} Sao khởi đầu)</span>
          </button>
        </div>
      </form>
    </div>
  );
}
`
);

// ============================================================================
// 4. STUDENT PROFILE, 48H GRACE GRADE SWITCH & STAR-UNLOCK SECONDARY GRADE MODAL
// ============================================================================
writeFile(
    'src/components/student/StudentProfileGradeModal.tsx',
    String.raw`'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Lock,
  RefreshCw,
  Send,
  ShieldCheck,
  Star,
  Unlock,
  X,
} from 'lucide-react';
import { EDUCATION_STAGES } from '@/modules/knowledge-tree/learning-path-engine';
import {
  GREEK_AVATARS,
  SECONDARY_GRADE_UNLOCK_COST,
  applyPrimaryGradeChange,
  canAccessGrade,
  evaluateGradeChangeEligibility,
  formatGradeLabel,
  getNowTimestampMs,
  submitAdminGradeChangeRequest,
  unlockSecondaryGradeWithStars,
  type GreekAvatarId,
  type StudentOnboardingProfile,
  type StudentStarWalletState,
} from '@/modules/student/student-profile-engine';
import { GreekAvatarIcon } from '@/components/student/GreekAvatarIcon';

interface Props {
  profile: StudentOnboardingProfile;
  wallet: StudentStarWalletState;
  nowMs: number;
  initialTab?: 'profile' | 'unlock';
  highlightGradeCode?: string | null;
  onClose: () => void;
  onUpdateProfileAndWallet: (
    nextProfile: StudentOnboardingProfile,
    nextWallet: StudentStarWalletState,
    notice?: string
  ) => void;
  onSwitchToGrade: (gradeCode: string) => void;
  onResetProfile: () => void;
}

export function StudentProfileGradeModal({
  profile,
  wallet,
  nowMs,
  initialTab = 'profile',
  highlightGradeCode = null,
  onClose,
  onUpdateProfileAndWallet,
  onSwitchToGrade,
  onResetProfile,
}: Props) {
  const [tab, setTab] = useState<'profile' | 'unlock'>(initialTab);
  const [selectedNewPrimary, setSelectedNewPrimary] = useState<string>(profile.primaryGrade);
  const [requestGrade, setRequestGrade] = useState<string>(highlightGradeCode || '11');
  const [requestReason, setRequestReason] = useState<string>('');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const eligibility = evaluateGradeChangeEligibility(profile, nowMs);

  const handleChangeAvatar = (avatarId: GreekAvatarId) => {
    onUpdateProfileAndWallet(
      { ...profile, avatarId },
      wallet,
      'Đã cập nhật biểu tượng Thần thoại.'
    );
  };

  const handleConfirmPrimaryChange = () => {
    const res = applyPrimaryGradeChange(profile, selectedNewPrimary, getNowTimestampMs());
    if (!res.ok) {
      setFeedback({ ok: false, text: res.error || 'Không thể đổi khối lớp lúc này.' });
      return;
    }
    onUpdateProfileAndWallet(
      res.nextProfile,
      wallet,
      'Đã chuyển khối lớp chính sang ' +
        formatGradeLabel(selectedNewPrimary) +
        ' (giữ nguyên 100% tiến độ & Ví Sao).'
    );
    onSwitchToGrade(selectedNewPrimary);
    setFeedback({
      ok: true,
      text: 'Đã chuyển sang ' + formatGradeLabel(selectedNewPrimary) + ' thành công!',
    });
  };

  const handleSendAdminRequest = () => {
    const updated = submitAdminGradeChangeRequest(
      profile,
      requestGrade,
      requestReason,
      getNowTimestampMs()
    );
    onUpdateProfileAndWallet(
      updated,
      wallet,
      'Đã gửi yêu cầu đổi sang ' + formatGradeLabel(requestGrade) + ' tới quản trị viên.'
    );
    setFeedback({
      ok: true,
      text: 'Đã ghi nhận yêu cầu đổi sang ' + formatGradeLabel(requestGrade) + ' chờ Admin duyệt.',
    });
  };

  const handleUnlockGrade = (gradeCode: string) => {
    const res = unlockSecondaryGradeWithStars(profile, wallet, gradeCode, getNowTimestampMs());
    if (!res.ok) {
      setFeedback({ ok: false, text: res.error || 'Chưa đủ Sao để mở khóa.' });
      return;
    }
    onUpdateProfileAndWallet(
      res.nextProfile,
      res.nextWallet,
      'Đã mở khóa ' + formatGradeLabel(gradeCode) + ' (-' + SECONDARY_GRADE_UNLOCK_COST + ' ★)!'
    );
    onSwitchToGrade(gradeCode);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="al-scrollbar max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-2xl border border-[#E6C24A]/55 bg-[#0B1320] p-5 text-[#F1ECE1] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#24324A] pb-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E6C24A]/60 bg-[#131D2E] text-[#E6C24A]">
              <GreekAvatarIcon avatarId={profile.avatarId} className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-white">{profile.nickname}</h2>
                <span className="rounded bg-[#E6C24A]/20 px-2 py-0.5 text-[11px] font-bold text-[#E6C24A]">
                  Khối chính: {formatGradeLabel(profile.primaryGrade)}
                </span>
                <span className="inline-flex items-center gap-1 rounded border border-[#E6C24A]/50 bg-[#131D2E] px-2 py-0.5 font-mono text-[11px] font-bold text-[#E6C24A]">
                  <Star className="h-3 w-3 fill-current" />
                  <span>{wallet.balance} ★</span>
                </span>
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[#94A3B8]">
                {profile.ageBracket === 'under_16' ? (
                  <span className="inline-flex items-center gap-1 text-emerald-300">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Bảo vệ &lt;16 tuổi · Bí danh công khai: {profile.aliasCode}</span>
                  </span>
                ) : (
                  <span>Nhóm tuổi 16+ · Hồ sơ học tập cá nhân</span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#24324A] bg-[#131D2E] p-1.5 text-[#94A3B8] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab Bar */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setTab('unlock');
              setFeedback(null);
            }}
            className={
              'flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ' +
              (tab === 'unlock'
                ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                : 'border-[#24324A] bg-[#131D2E] text-[#F1ECE1]')
            }
          >
            <Unlock className="h-3.5 w-3.5" />
            <span>Mở khóa Khối phụ ({SECONDARY_GRADE_UNLOCK_COST} ★/khối)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTab('profile');
              setFeedback(null);
            }}
            className={
              'flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ' +
              (tab === 'profile'
                ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                : 'border-[#24324A] bg-[#131D2E] text-[#F1ECE1]')
            }
          >
            <Clock className="h-3.5 w-3.5" />
            <span>Hồ sơ &amp; Đổi Khối chính (Ân hạn 48h)</span>
          </button>
        </div>

        {feedback && (
          <div
            className={
              'rounded-xl border px-3.5 py-2 text-xs ' +
              (feedback.ok
                ? 'border-emerald-400/50 bg-emerald-950/35 text-emerald-200'
                : 'border-amber-400/50 bg-amber-950/35 text-amber-200')
            }
          >
            {feedback.text}
          </div>
        )}

        {/* TAB A: UNLOCK SECONDARY GRADES WITH STAR WALLET */}
        {tab === 'unlock' && (
          <div className="space-y-4">
            {highlightGradeCode && !canAccessGrade(profile, highlightGradeCode) && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E6C24A]/60 bg-[#E6C24A]/12 p-3.5 text-xs">
                <div>
                  <div className="font-bold text-[#E6C24A]">
                    {formatGradeLabel(highlightGradeCode)} đang khóa (Khối phụ)
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#CBD5E1]">
                    Dùng <strong>{SECONDARY_GRADE_UNLOCK_COST} Sao</strong> tích lũy từ việc học để
                    mở vĩnh viễn toàn bộ Cây Tri thức của {formatGradeLabel(highlightGradeCode)}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleUnlockGrade(highlightGradeCode)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-3.5 py-2 text-xs font-bold text-[#0B1320] hover:brightness-105"
                >
                  <Unlock className="h-3.5 w-3.5" />
                  <span>Mở {formatGradeLabel(highlightGradeCode)} (-{SECONDARY_GRADE_UNLOCK_COST} ★)</span>
                </button>
              </div>
            )}

            <div className="space-y-2.5 rounded-xl border border-[#24324A] bg-[#131D2E]/85 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-white">Chọn khối lớp muốn truy cập</span>
                <span className="text-[11px] text-[#94A3B8]">
                  Số dư hiện tại: <strong className="text-[#E6C24A]">{wallet.balance} ★</strong> ·
                  Tích thêm bằng cách làm đúng câu Thử sức (+3 ★/câu)
                </span>
              </div>

              {EDUCATION_STAGES.map((stage) => (
                <div key={stage.id} className="space-y-1">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                    {stage.label}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {stage.grades.map((gCode) => {
                      const isPrimary = gCode === profile.primaryGrade;
                      const isUnlocked = canAccessGrade(profile, gCode);
                      const isTarget = gCode === highlightGradeCode;
                      return (
                        <button
                          key={gCode}
                          type="button"
                          onClick={() => {
                            if (isUnlocked) {
                              onSwitchToGrade(gCode);
                              onClose();
                            } else {
                              handleUnlockGrade(gCode);
                            }
                          }}
                          className={
                            'inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ' +
                            (isPrimary
                              ? 'border-emerald-400/60 bg-emerald-950/40 text-emerald-200'
                              : isUnlocked
                                ? 'border-sky-400/60 bg-sky-950/35 text-sky-200'
                                : isTarget
                                  ? 'border-[#E6C24A] bg-[#E6C24A]/20 text-[#E6C24A]'
                                  : 'border-[#24324A] bg-[#0B1320] text-[#CBD5E1] hover:border-[#E6C24A]')
                          }
                        >
                          {isUnlocked ? (
                            <CheckCircle2 className="h-3 w-3 shrink-0" />
                          ) : (
                            <Lock className="h-3 w-3 shrink-0 text-[#E6C24A]" />
                          )}
                          <span>{formatGradeLabel(gCode)}</span>
                          {!isUnlocked && (
                            <span className="font-mono text-[10px] text-[#E6C24A]">
                              {SECONDARY_GRADE_UNLOCK_COST}★
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Star Wallet Recent History */}
            <div className="space-y-2 rounded-xl border border-[#24324A] bg-[#131D2E]/70 p-3.5 text-xs">
              <div className="font-bold text-[#E6C24A]">Biến động Ví Sao gần đây</div>
              <div className="max-h-36 space-y-1.5 overflow-y-auto">
                {wallet.history.slice(0, 8).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-lg bg-[#0B1320] px-3 py-1.5 text-[11px]"
                  >
                    <span className="truncate text-[#CBD5E1]">{item.label}</span>
                    <span
                      className={
                        'shrink-0 font-mono font-bold ' +
                        (item.delta >= 0 ? 'text-emerald-300' : 'text-amber-300')
                      }
                    >
                      {item.delta >= 0 ? '+' + item.delta : item.delta} ★
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB B: PROFILE, 48H GRACE PERIOD CHANGE & PRIVACY RIGHTS */}
        {tab === 'profile' && (
          <div className="space-y-4 text-xs">
            {/* Avatar Switcher */}
            <div className="space-y-2 rounded-xl border border-[#24324A] bg-[#131D2E]/85 p-3.5">
              <div className="font-bold text-[#E6C24A]">Đổi Avatar Thần thoại Hy Lạp</div>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {GREEK_AVATARS.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => handleChangeAvatar(av.id)}
                    className={
                      'flex flex-col items-center gap-1 rounded-lg border p-2 transition ' +
                      (profile.avatarId === av.id
                        ? 'border-[#E6C24A] bg-[#E6C24A]/20 text-[#E6C24A]'
                        : 'border-[#24324A] bg-[#0B1320] text-[#CBD5E1] hover:border-[#E6C24A]/50')
                    }
                  >
                    <GreekAvatarIcon avatarId={av.id} className="h-5 w-5" />
                    <span className="text-[10px]">{av.nameVi}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 48h Grace Period / 90-Day Cooldown Primary Grade Switch */}
            <div className="space-y-3 rounded-xl border border-[#24324A] bg-[#131D2E]/85 p-4">
              <div className="flex items-center gap-2 font-bold text-white">
                <Clock className="h-4 w-4 text-[#E6C24A]" />
                <span>Xử lý chọn nhầm Khối lớp (Quy tắc 48 giờ ân hạn — Chu kỳ 90 ngày)</span>
              </div>

              <p
                className={
                  'rounded-lg border px-3 py-2 text-[11px] leading-relaxed ' +
                  (eligibility.allowed
                    ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
                    : 'border-amber-500/40 bg-amber-950/30 text-amber-200')
                }
              >
                {eligibility.reasonVi}
              </p>

              {eligibility.allowed ? (
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={selectedNewPrimary}
                    onChange={(e) => setSelectedNewPrimary(e.target.value)}
                    className="rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-1.5 text-xs font-semibold text-white focus:border-[#E6C24A] focus:outline-none"
                  >
                    {EDUCATION_STAGES.flatMap((s) => s.grades).map((gCode) => (
                      <option key={gCode} value={gCode}>
                        {formatGradeLabel(gCode)}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    disabled={selectedNewPrimary === profile.primaryGrade}
                    onClick={handleConfirmPrimaryChange}
                    className="rounded-lg bg-[#E6C24A] px-4 py-1.5 text-xs font-bold text-[#0B1320] hover:brightness-105 disabled:opacity-45"
                  >
                    Xác nhận đổi Khối lớp (Bảo toàn 100% tiến độ)
                  </button>
                </div>
              ) : (
                <div className="space-y-2 rounded-lg border border-[#24324A] bg-[#0B1320] p-3">
                  <div className="font-semibold text-[#E6C24A]">
                    Gửi yêu cầu đổi khối lớp tới Admin (duyệt thủ công)
                  </div>
                  {profile.pendingGradeChangeRequest ? (
                    <div className="text-[11px] text-emerald-300">
                      Đã gửi yêu cầu chuyển sang{' '}
                      <strong>
                        {formatGradeLabel(profile.pendingGradeChangeRequest.requestedGrade)}
                      </strong>{' '}
                      (Lý do: {profile.pendingGradeChangeRequest.reason}).
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={requestGrade}
                        onChange={(e) => setRequestGrade(e.target.value)}
                        className="rounded-lg border border-[#24324A] bg-[#131D2E] px-2.5 py-1.5 text-xs text-white"
                      >
                        {EDUCATION_STAGES.flatMap((s) => s.grades)
                          .filter((g) => g !== profile.primaryGrade)
                          .map((gCode) => (
                            <option key={gCode} value={gCode}>
                              {formatGradeLabel(gCode)}
                            </option>
                          ))}
                      </select>
                      <input
                        type="text"
                        value={requestReason}
                        onChange={(e) => setRequestReason(e.target.value)}
                        placeholder="Lý do (ví dụ: bấm nhầm khối lớp)..."
                        className="min-w-[180px] flex-1 rounded-lg border border-[#24324A] bg-[#131D2E] px-2.5 py-1.5 text-xs text-white"
                      />
                      <button
                        type="button"
                        onClick={handleSendAdminRequest}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E6C24A]/60 bg-[#E6C24A]/15 px-3 py-1.5 text-xs font-bold text-[#E6C24A] hover:bg-[#E6C24A] hover:text-[#0B1320]"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>Gửi yêu cầu</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Personal Data Subject Right: Local Profile Reset */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#24324A] bg-[#131D2E]/50 px-3.5 py-2.5 text-[11px] text-[#94A3B8]">
              <span>
                Quyền bảo vệ dữ liệu cá nhân: Bạn có thể đặt lại hồ sơ khởi động cục bộ bất cứ lúc
                nào.
              </span>
              <button
                type="button"
                onClick={onResetProfile}
                className="inline-flex items-center gap-1 rounded-lg border border-[#24324A] bg-[#0B1320] px-2.5 py-1 text-[11px] text-[#CBD5E1] hover:border-rose-400 hover:text-rose-200"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Chạy lại chào mừng 15s</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
`
);

// ============================================================================
// 5. UPDATE MythosTopBar.tsx TO SYNC SESSION ROLE & LIVE STUDENT STAR WALLET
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
// 6. PATCH KnowledgeTreeHubClient.tsx (STUDENT ONBOARDING + GRADE LOCK + 48H MODAL + EARN STARS)
// ============================================================================
{
    const rel = 'src/components/lyceum/KnowledgeTreeHubClient.tsx';
    let src = readClean(rel);

    if (!src.includes('StudentOnboardingModal')) {
        // 6a. Add Lock icon to lucide-react import
        src = replaceOrThrow(
            src,
            '  PanelLeft,',
            '  Lock,\n  PanelLeft,',
            'lucide Lock import'
        );

        // 6b. Import Student Onboarding, Profile/Unlock Modal, GreekAvatarIcon & engine
        src = replaceOrThrow(
            src,
            `import {
  ROLE_PREVIEW_EVENT,
  ROLE_PREVIEW_STORAGE_KEY,
  type EffectivePreviewRole,
} from '@/modules/auth/role-view-config';`,
            `import {
  ROLE_PREVIEW_EVENT,
  ROLE_PREVIEW_STORAGE_KEY,
  type EffectivePreviewRole,
} from '@/modules/auth/role-view-config';
import {
  SECONDARY_GRADE_UNLOCK_COST,
  SESSION_SYNC_EVENT,
  SESSION_SYNC_REQUEST_EVENT,
  STUDENT_PROFILE_STORAGE_KEY,
  STUDENT_WALLET_EVENT,
  STUDENT_WALLET_STORAGE_KEY,
  awardStudyStars,
  canAccessGrade,
  createInitialStarWallet,
  formatGradeLabel,
  getNowTimestampMs,
  type StudentOnboardingProfile,
  type StudentStarWalletState,
} from '@/modules/student/student-profile-engine';
import { GreekAvatarIcon } from '@/components/student/GreekAvatarIcon';
import { StudentOnboardingModal } from '@/components/student/StudentOnboardingModal';
import { StudentProfileGradeModal } from '@/components/student/StudentProfileGradeModal';`,
            'student engine imports'
        );

        // 6c. Add Student mode, profile, wallet & modal state right after effectiveAdminEditor
        src = replaceOrThrow(
            src,
            '  const effectiveAdminEditor = isAdminEditor && previewRole === \'admin\';',
            `  const effectiveAdminEditor = isAdminEditor && previewRole === 'admin';
  const [sessionEffectiveRole, setSessionEffectiveRole] = useState<string>(
    isAdminEditor ? 'admin' : 'student'
  );
  const [studentHydrated, setStudentHydrated] = useState<boolean>(false);
  const [studentProfile, setStudentProfile] = useState<StudentOnboardingProfile | null>(null);
  const [studentWallet, setStudentWallet] = useState<StudentStarWalletState>(() =>
    createInitialStarWallet(30, 0)
  );
  const [studentNowMs, setStudentNowMs] = useState<number>(0);
  const [profileModalState, setProfileModalState] = useState<{
    open: boolean;
    tab: 'profile' | 'unlock';
    highlightGradeCode: string | null;
  }>({ open: false, tab: 'profile', highlightGradeCode: null });

  const isStudentMode =
    (isAdminEditor && previewRole === 'student') ||
    (!isAdminEditor && sessionEffectiveRole === 'student');

  useEffect(() => {
    const hydrateStudent = () => {
      const now = getNowTimestampMs();
      setStudentNowMs(now);
      try {
        const rawProf = window.localStorage.getItem(STUDENT_PROFILE_STORAGE_KEY);
        if (rawProf) {
          const parsedProf = JSON.parse(rawProf) as StudentOnboardingProfile;
          if (parsedProf && parsedProf.primaryGrade) {
            setStudentProfile(parsedProf);
          }
        }
        const rawWal = window.localStorage.getItem(STUDENT_WALLET_STORAGE_KEY);
        if (rawWal) {
          const parsedWal = JSON.parse(rawWal) as StudentStarWalletState;
          if (parsedWal && typeof parsedWal.balance === 'number') {
            setStudentWallet(parsedWal);
          } else {
            setStudentWallet(createInitialStarWallet(30, now));
          }
        } else {
          setStudentWallet(createInitialStarWallet(30, now));
        }
      } catch {
        setStudentWallet(createInitialStarWallet(30, now));
      }
      setStudentHydrated(true);
    };

    const timer = window.setTimeout(hydrateStudent, 0);

    const onSessionSync = (e: Event) => {
      const detail = (
        e as CustomEvent<{
          actualRole: string;
          effectiveRole: string;
          creditsBalance: number;
        }>
      ).detail;
      if (!detail) return;
      setSessionEffectiveRole(detail.effectiveRole);
      if (typeof detail.creditsBalance === 'number' && detail.creditsBalance > 0) {
        setStudentWallet((prev) => {
          const saved = window.localStorage.getItem(STUDENT_WALLET_STORAGE_KEY);
          if (saved) return prev;
          return createInitialStarWallet(detail.creditsBalance, getNowTimestampMs());
        });
      }
    };

    window.addEventListener(SESSION_SYNC_EVENT, onSessionSync);
    window.dispatchEvent(new Event(SESSION_SYNC_REQUEST_EVENT));

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(SESSION_SYNC_EVENT, onSessionSync);
    };
  }, []);

  const persistStudentState = (
    nextProfile: StudentOnboardingProfile,
    nextWallet: StudentStarWalletState,
    notice?: string
  ) => {
    setStudentProfile(nextProfile);
    setStudentWallet(nextWallet);
    setStudentNowMs(getNowTimestampMs());
    try {
      window.localStorage.setItem(STUDENT_PROFILE_STORAGE_KEY, JSON.stringify(nextProfile));
      window.localStorage.setItem(STUDENT_WALLET_STORAGE_KEY, JSON.stringify(nextWallet));
      window.dispatchEvent(new CustomEvent(STUDENT_WALLET_EVENT, { detail: nextWallet.balance }));
    } catch {
      // Ignore storage errors
    }
    if (notice) setStatusNotice(notice);
  };

  const applyGradeSelectionDirect = (gradeCode: string) => {
    setSelectedGradeCode(gradeCode);
    setActivePeriod(null);
    setChapterChallengeOpen(false);
    setUnitMenuOpen(false);
    const found = catalog.find((g) => g.gradeCode === gradeCode);
    const firstCh = found?.chapters[0];
    const firstLs = firstCh?.lessons[0];
    if (firstCh) {
      setSelectedChapterId(firstCh.id);
      setExpandedChapters((prev) => ({ ...prev, [firstCh.id]: true }));
    }
    if (firstLs) {
      setSelectedLessonId(firstLs.id);
      setSelectedUnitId(firstLs.units[0]?.id ?? '');
      setSelectedExampleIdx(0);
      setActivePane('method');
    }
  };

  // Auto-snap Student into their primaryGrade if current selectedGradeCode is locked
  useEffect(() => {
    if (!isStudentMode || !studentProfile) return;
    if (canAccessGrade(studentProfile, selectedGradeCode)) return;
    const timer = window.setTimeout(() => {
      const target = studentProfile.primaryGrade;
      setSelectedGradeCode(target);
      const found = catalog.find((g) => g.gradeCode === target);
      const firstCh = found?.chapters[0];
      const firstLs = firstCh?.lessons[0];
      if (firstCh) {
        setSelectedChapterId(firstCh.id);
        setExpandedChapters((prev) => ({ ...prev, [firstCh.id]: true }));
      }
      if (firstLs) {
        setSelectedLessonId(firstLs.id);
        setSelectedUnitId(firstLs.units[0]?.id ?? '');
        setSelectedExampleIdx(0);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [isStudentMode, studentProfile, selectedGradeCode, catalog]);

  const handleAwardPracticeStar = (eventId: string, label: string) => {
    if (!isStudentMode || !studentProfile) return;
    const now = getNowTimestampMs();
    const { nextWallet, granted, capped } = awardStudyStars(
      studentWallet,
      eventId,
      3,
      'Đúng câu Thử sức: ' + label,
      now
    );
    const nextProfile: StudentOnboardingProfile = {
      ...studentProfile,
      completedPracticeCount: studentProfile.completedPracticeCount + 1,
    };
    if (granted > 0) {
      persistStudentState(
        nextProfile,
        nextWallet,
        'Chính xác! Bạn nhận được +' + granted + ' ★ vào Ví Sao (Tổng: ' + nextWallet.balance + ' ★).'
      );
    } else if (capped) {
      persistStudentState(
        nextProfile,
        studentWallet,
        'Chính xác! Bạn đã đạt trần thưởng 30 ★ hôm nay — tiếp tục luyện tập nhé.'
      );
    }
  };`,
            'student profile state insertion'
        );

        // 6d. Guard handleSelectGrade when Student clicks a locked secondary grade
        src = replaceOrThrow(
            src,
            `  const handleSelectGrade = (gradeCode: string) => {
    setSelectedGradeCode(gradeCode);
    setActivePeriod(null);
    setChapterChallengeOpen(false);
    setUnitMenuOpen(false);
    const found = catalog.find((g) => g.gradeCode === gradeCode);
    const firstCh = found?.chapters[0];
    const firstLs = firstCh?.lessons[0];
    if (firstCh) {
      setSelectedChapterId(firstCh.id);
      setExpandedChapters((prev) => ({ ...prev, [firstCh.id]: true }));
    }
    if (firstLs) {
      setSelectedLessonId(firstLs.id);
      setSelectedUnitId(firstLs.units[0]?.id ?? '');
      setSelectedExampleIdx(0);
      setActivePane('method');
    }
  };`,
            `  const handleSelectGrade = (gradeCode: string) => {
    if (isStudentMode && studentProfile && !canAccessGrade(studentProfile, gradeCode)) {
      setDrawerOpen(false);
      setStudentNowMs(getNowTimestampMs());
      setProfileModalState({
        open: true,
        tab: 'unlock',
        highlightGradeCode: gradeCode,
      });
      return;
    }
    applyGradeSelectionDirect(gradeCode);
  };`,
            'handleSelectGrade guard'
        );

        // 6e. Show lock label on secondary grades inside Breadcrumb Grade <select>
        src = replaceOrThrow(
            src,
            `                  return (
                    <option key={gCode} value={gCode}>
                      {found ? found.label : gCode}
                    </option>
                  );`,
            `                  const locked = Boolean(
                    isStudentMode && studentProfile && !canAccessGrade(studentProfile, gCode)
                  );
                  const baseLabel = found ? found.label : gCode;
                  return (
                    <option key={gCode} value={gCode}>
                      {locked ? '🔒 ' + baseLabel + ' (' + SECONDARY_GRADE_UNLOCK_COST + '★)' : baseLabel}
                    </option>
                  );`,
            'breadcrumb grade select lock label'
        );

        // 6f. Add compact Student Profile & Star Pill right on the Breadcrumb bar
        src = replaceOrThrow(
            src,
            `        {/* Right: Periodic Arena Dropdown + Admin Editor Toggle */}
        <div className="flex shrink-0 items-center gap-2">`,
            `        {/* Right: Student Profile Pill + Periodic Arena Dropdown + Admin Editor Toggle */}
        <div className="flex shrink-0 items-center gap-2">
          {isStudentMode && studentProfile && (
            <button
              type="button"
              onClick={() => {
                setStudentNowMs(getNowTimestampMs());
                setProfileModalState({ open: true, tab: 'profile', highlightGradeCode: null });
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6C24A]/50 bg-[#0B1320] px-2.5 py-1.5 text-xs font-semibold text-[#F1ECE1] transition hover:border-[#E6C24A]"
              title="Hồ sơ học sinh · Đổi lớp (Ân hạn 48h) · Mở khóa khối phụ bằng Ví Sao"
            >
              <GreekAvatarIcon avatarId={studentProfile.avatarId} className="h-4 w-4 text-[#E6C24A]" />
              <span className="hidden max-w-[100px] truncate sm:inline">
                {studentProfile.nickname}
              </span>
              <span className="rounded bg-[#E6C24A]/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#E6C24A]">
                {formatGradeLabel(studentProfile.primaryGrade)}
              </span>
            </button>
          )}`,
            'breadcrumb student profile pill'
        );

        // 6g. Show lock indicator in Mục lục Slide-over Drawer grade buttons
        src = replaceOrThrow(
            src,
            `                        const active = selectedGradeCode === gCode;
                        return (
                          <button
                            key={gCode}
                            type="button"
                            onClick={() => handleSelectGrade(gCode)}
                            className={
                              'rounded-md border px-2 py-0.5 text-[11px] font-semibold transition ' +
                              (active
                                ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                                : 'border-[#24324A] bg-[#131D2E] text-[#F1ECE1]/85 hover:border-[#E6C24A]/50')
                            }
                          >
                            {gCode === 'uni' ? 'Đại học' : 'L' + gCode}
                          </button>
                        );`,
            `                        const active = selectedGradeCode === gCode;
                        const locked = Boolean(
                          isStudentMode && studentProfile && !canAccessGrade(studentProfile, gCode)
                        );
                        return (
                          <button
                            key={gCode}
                            type="button"
                            onClick={() => handleSelectGrade(gCode)}
                            className={
                              'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold transition ' +
                              (active
                                ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                                : locked
                                  ? 'border-[#24324A] bg-[#0B1320] text-[#64748B] hover:border-[#E6C24A]/60 hover:text-[#E6C24A]'
                                  : 'border-[#24324A] bg-[#131D2E] text-[#F1ECE1]/85 hover:border-[#E6C24A]/50')
                            }
                          >
                            {locked && <Lock className="h-2.5 w-2.5 shrink-0 text-[#E6C24A]" />}
                            <span>{gCode === 'uni' ? 'Đại học' : 'L' + gCode}</span>
                          </button>
                        );`,
            'drawer grade lock indicator'
        );

        // 6h. Award +3 Study Stars live when a student answers a Practice question correctly
        src = replaceOrThrow(
            src,
            `                          onCheck={() =>
                            setCheckedAnswers((prev) => ({ ...prev, [qKey]: true }))
                          }
                          checkButtonLabel="Kiểm tra đáp án"`,
            `                          onCheck={() => {
                            setCheckedAnswers((prev) => ({ ...prev, [qKey]: true }));
                            if (selectedAnswers[qKey] === item.correctIndex) {
                              handleAwardPracticeStar(
                                canonicalId,
                                item.label || 'Câu ' + (pIdx + 1)
                              );
                            }
                          }}
                          checkButtonLabel="Kiểm tra đáp án"`,
            'practice star reward hook'
        );

        // 6i. Mount StudentOnboardingModal and StudentProfileGradeModal before closing wrapper
        src = replaceOrThrow(
            src,
            `      </main>
    </div>
    </QuestionMediaProvider>`,
            `      </main>

      {/* 15-Second Student Onboarding Modal (Auto-shows for new Students or Admin Student Preview) */}
      {isStudentMode && studentHydrated && !studentProfile && (
        <StudentOnboardingModal
          defaultName={viewerName}
          onComplete={(createdProfile) => {
            const now = getNowTimestampMs();
            const startWallet =
              studentWallet.balance > 0 ? studentWallet : createInitialStarWallet(30, now);
            persistStudentState(
              createdProfile,
              startWallet,
              'Chào mừng ' +
                createdProfile.nickname +
                '! Đã mở sẵn ' +
                formatGradeLabel(createdProfile.primaryGrade) +
                ' và tặng +' +
                startWallet.balance +
                ' ★ khởi đầu.'
            );
            applyGradeSelectionDirect(createdProfile.primaryGrade);
          }}
        />
      )}

      {/* Student Profile, 48h Grace Period & Star-Unlock Secondary Grades Modal */}
      {isStudentMode && studentProfile && profileModalState.open && (
        <StudentProfileGradeModal
          profile={studentProfile}
          wallet={studentWallet}
          nowMs={studentNowMs || getNowTimestampMs()}
          initialTab={profileModalState.tab}
          highlightGradeCode={profileModalState.highlightGradeCode}
          onClose={() =>
            setProfileModalState({ open: false, tab: 'profile', highlightGradeCode: null })
          }
          onUpdateProfileAndWallet={(nextProfile, nextWallet, notice) =>
            persistStudentState(nextProfile, nextWallet, notice)
          }
          onSwitchToGrade={(gradeCode) => applyGradeSelectionDirect(gradeCode)}
          onResetProfile={() => {
            try {
              window.localStorage.removeItem(STUDENT_PROFILE_STORAGE_KEY);
            } catch {
              // Ignore storage error
            }
            setStudentProfile(null);
            setProfileModalState({ open: false, tab: 'profile', highlightGradeCode: null });
          }}
        />
      )}
    </div>
    </QuestionMediaProvider>`,
            'mount student modals'
        );

        writeFile(rel, src);
    } else {
        console.log('[OK] KnowledgeTreeHubClient.tsx da co StudentOnboardingModal');
    }
}

// ============================================================================
// 7. VITEST UNIT TESTS FOR STEP 31 (ONBOARDING, 48H GRACE, 90D COOLDOWN, 50-STAR UNLOCK)
// ============================================================================
writeFile(
    'tests/knowledge-tree/step31-student-onboarding.test.ts',
    String.raw`import { describe, expect, it } from 'vitest';
import {
  SECONDARY_GRADE_UNLOCK_COST,
  applyPrimaryGradeChange,
  awardStudyStars,
  canAccessGrade,
  createInitialStarWallet,
  createInitialStudentProfile,
  evaluateGradeChangeEligibility,
  submitAdminGradeChangeRequest,
  unlockSecondaryGradeWithStars,
} from '@/modules/student/student-profile-engine';

describe('Step 31 — Student 15s Onboarding, Privacy Alias, 48h Grace Switch & 50-Star Unlock', () => {
  const T0 = Date.parse('2026-12-13T10:00:00Z');
  const HOUR = 60 * 60 * 1000;
  const DAY = 24 * HOUR;

  it('creates under-16 profile with anonymous Greek alias and restricts access strictly to primaryGrade', () => {
    const profile = createInitialStudentProfile(
      {
        nickname: 'Minh Anh',
        primaryGrade: '12',
        ageBracket: 'under_16',
        avatarId: 'owl',
      },
      T0
    );

    expect(profile.aliasCode).toMatch(/^LYCEUM-\d{4}$/);
    expect(canAccessGrade(profile, '12')).toBe(true);
    expect(canAccessGrade(profile, '11')).toBe(false);
    expect(canAccessGrade(profile, '10')).toBe(false);
  });

  it('allows 1 free grade fix within 48h grace period, then enforces 90-day cooldown + admin request fallback', () => {
    let profile = createInitialStudentProfile(
      {
        nickname: 'Gia Huy',
        primaryGrade: '11',
        ageBracket: '16_plus',
        avatarId: 'athena',
      },
      T0
    );

    // 10 hours later -> within 48h grace period
    const check10h = evaluateGradeChangeEligibility(profile, T0 + 10 * HOUR);
    expect(check10h.allowed).toBe(true);
    expect(check10h.mode).toBe('grace_48h');

    // Misclick fix: switch 11 -> 12
    const changed = applyPrimaryGradeChange(profile, '12', T0 + 10 * HOUR);
    expect(changed.ok).toBe(true);
    profile = changed.nextProfile;
    expect(profile.primaryGrade).toBe('12');
    expect(profile.freeGraceChangeUsed).toBe(true);

    // Attempting a second change 2 days later -> locked by 90-day cooldown
    const checkLocked = evaluateGradeChangeEligibility(profile, T0 + 2 * DAY);
    expect(checkLocked.allowed).toBe(false);
    expect(checkLocked.mode).toBe('locked');
    expect(checkLocked.remainingCooldownDays).toBeGreaterThan(80);

    // Admin manual request fallback
    const withReq = submitAdminGradeChangeRequest(profile, '10', 'Chon nham khoi', T0 + 2 * DAY);
    expect(withReq.pendingGradeChangeRequest?.requestedGrade).toBe('10');

    // After 91 days -> cooldown expired, allowed to promote grade
    const checkAfter91d = evaluateGradeChangeEligibility(profile, T0 + 91 * DAY);
    expect(checkAfter91d.allowed).toBe(true);
    expect(checkAfter91d.mode).toBe('cooldown_expired');
  });

  it('requires 50 Stars to unlock a secondary grade and supports idempotent daily-capped Star earning', () => {
    const profile = createInitialStudentProfile(
      {
        nickname: 'Minh Anh',
        primaryGrade: '12',
        ageBracket: 'under_16',
        avatarId: 'pegasus',
      },
      T0
    );
    let wallet = createInitialStarWallet(30, T0);
    expect(wallet.balance).toBe(30);

    // 30 Stars is not enough to unlock Grade 11 (costs 50 Stars)
    const failRes = unlockSecondaryGradeWithStars(profile, wallet, '11', T0 + HOUR);
    expect(failRes.ok).toBe(false);
    expect(failRes.error).toContain('20 Sao');

    // Earn 25 Stars on day 1 across distinct exercises (duplicate eventId ignored)
    const r1 = awardStudyStars(wallet, 'q-1', 15, 'Luyện tập 1', T0 + HOUR);
    wallet = r1.nextWallet;
    const dup = awardStudyStars(wallet, 'q-1', 15, 'Luyện tập 1', T0 + HOUR);
    expect(dup.granted).toBe(0);

    // Respect daily cap of 30 Stars/day (request 25 more -> only 15 granted)
    const r2 = awardStudyStars(wallet, 'q-2', 25, 'Luyện tập 2', T0 + 2 * HOUR);
    expect(r2.granted).toBe(15);
    expect(r2.capped).toBe(true);
    wallet = r2.nextWallet;
    expect(wallet.balance).toBe(60);

    // Now unlock Grade 11 for 50 Stars
    const okRes = unlockSecondaryGradeWithStars(profile, wallet, '11', T0 + 3 * HOUR);
    expect(okRes.ok).toBe(true);
    expect(okRes.nextWallet.balance).toBe(60 - SECONDARY_GRADE_UNLOCK_COST);
    expect(canAccessGrade(okRes.nextProfile, '11')).toBe(true);
    expect(canAccessGrade(okRes.nextProfile, '12')).toBe(true);
  });
});
`
);

console.log('\n=== HOAN TAT STEP 31 (MAN HINH CHAO MUNG 15S + AVATAR HY LAP + MO KHOA KHOI PHU 50 SAO + AN HAN 48H) ===');