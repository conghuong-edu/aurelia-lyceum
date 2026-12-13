import {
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
