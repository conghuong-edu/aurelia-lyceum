import { describe, expect, it } from 'vitest';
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
