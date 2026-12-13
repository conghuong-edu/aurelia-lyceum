import { describe, expect, it } from 'vitest';
import {
  AURELIA_LORE_PROLOGUE,
  AURELIA_LORE_REALMS,
  STUDENT_JOURNEY_STEPS,
  canViewerSeeModeratedPost,
  computeStudentIsolationFlags,
} from '@/modules/student/student-lore-and-guard';

describe('Step 32 — Strict Student Isolation, Greek Lore & Community Moderation', () => {
  it('blocks Admin authoring/Ctrl+V for students even if server propIsAdminEditor was mispassed as true', () => {
    const leaked = computeStudentIsolationFlags({
      propIsAdminEditor: true,
      sessionActualRole: 'student',
      sessionEffectiveRole: 'student',
      previewRole: 'admin',
    });
    expect(leaked.trueAdmin).toBe(false);
    expect(leaked.effectiveAdminEditor).toBe(false);
    expect(leaked.isStudentMode).toBe(true);
  });

  it('grants Admin editing only when actual role is admin and preview is admin', () => {
    const adminFull = computeStudentIsolationFlags({
      propIsAdminEditor: true,
      sessionActualRole: 'admin',
      sessionEffectiveRole: 'admin',
      previewRole: 'admin',
    });
    expect(adminFull.effectiveAdminEditor).toBe(true);
    expect(adminFull.isStudentMode).toBe(false);

    const adminAsStudent = computeStudentIsolationFlags({
      propIsAdminEditor: true,
      sessionActualRole: 'admin',
      sessionEffectiveRole: 'student',
      previewRole: 'student',
    });
    expect(adminAsStudent.effectiveAdminEditor).toBe(false);
    expect(adminAsStudent.isStudentMode).toBe(true);

    const teacher = computeStudentIsolationFlags({
      propIsAdminEditor: false,
      sessionActualRole: 'teacher',
      sessionEffectiveRole: 'teacher',
      previewRole: 'admin',
    });
    expect(teacher.effectiveAdminEditor).toBe(false);
    expect(teacher.isStudentMode).toBe(false);
  });

  it('enforces pre-moderation visibility rules for Agora community posts', () => {
    // Admin sees everything
    expect(canViewerSeeModeratedPost('pending', false, 'admin')).toBe(true);
    expect(canViewerSeeModeratedPost('rejected', false, 'admin')).toBe(true);

    // Approved posts visible to everyone
    expect(canViewerSeeModeratedPost('approved', false, 'student')).toBe(true);
    expect(canViewerSeeModeratedPost('approved', false, 'guest')).toBe(true);

    // Another student's pending/rejected post is strictly hidden
    expect(canViewerSeeModeratedPost('pending', false, 'student')).toBe(false);
    expect(canViewerSeeModeratedPost('rejected', false, 'student')).toBe(false);

    // Author can see their own pending post waiting for Admin approval
    expect(canViewerSeeModeratedPost('pending', true, 'student')).toBe(true);
    expect(canViewerSeeModeratedPost('pending', true, 'guest')).toBe(false);
  });

  it('provides Greek Mythology BC lore and 4-step student journey guide', () => {
    expect(AURELIA_LORE_PROLOGUE).toContain('Trước Công nguyên'.toLowerCase().replace('trước công nguyên', 'trước Công nguyên'));
    expect(AURELIA_LORE_REALMS.length).toBeGreaterThanOrEqual(4);
    expect(STUDENT_JOURNEY_STEPS).toHaveLength(4);
  });
});
