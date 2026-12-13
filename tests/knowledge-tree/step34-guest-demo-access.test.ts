import { describe, expect, it } from 'vitest';
import { isRouteProtectedForGuest } from '@/modules/auth/public-demo-routes';
import { computeStudentIsolationFlags } from '@/modules/student/student-lore-and-guard';

describe('Step 34 — Guest Demo Access & 4-Role Isolation Policy', () => {
  it('allows Guests to view /lyceum/knowledge-tree in Demo mode while blocking /olympus, /admin & internal /lyceum routes', () => {
    expect(isRouteProtectedForGuest('/')).toBe(false);
    expect(isRouteProtectedForGuest('/login')).toBe(false);
    expect(isRouteProtectedForGuest('/journal')).toBe(false);
    expect(isRouteProtectedForGuest('/agora')).toBe(false);
    expect(isRouteProtectedForGuest('/lyceum/knowledge-tree')).toBe(false);

    expect(isRouteProtectedForGuest('/olympus')).toBe(true);
    expect(isRouteProtectedForGuest('/olympus/users')).toBe(true);
    expect(isRouteProtectedForGuest('/admin')).toBe(true);
    expect(isRouteProtectedForGuest('/lyceum/studio')).toBe(true);
  });

  it('strictly distinguishes Guest from Student, Teacher, and Admin in KnowledgeTreeHubClient', () => {
    const guestFlags = computeStudentIsolationFlags({
      propIsAdminEditor: false,
      sessionActualRole: 'guest',
      sessionEffectiveRole: 'guest',
      previewRole: 'student',
    });
    expect(guestFlags.isGuestMode).toBe(true);
    expect(guestFlags.isStudentMode).toBe(false);
    expect(guestFlags.effectiveAdminEditor).toBe(false);

    const studentFlags = computeStudentIsolationFlags({
      propIsAdminEditor: false,
      sessionActualRole: 'student',
      sessionEffectiveRole: 'student',
      previewRole: 'student',
    });
    expect(studentFlags.isGuestMode).toBe(false);
    expect(studentFlags.isStudentMode).toBe(true);
    expect(studentFlags.effectiveAdminEditor).toBe(false);

    const teacherFlags = computeStudentIsolationFlags({
      propIsAdminEditor: false,
      sessionActualRole: 'teacher',
      sessionEffectiveRole: 'teacher',
      previewRole: 'teacher',
    });
    expect(teacherFlags.isGuestMode).toBe(false);
    expect(teacherFlags.isStudentMode).toBe(false);
    expect(teacherFlags.effectiveAdminEditor).toBe(false);

    const adminFlags = computeStudentIsolationFlags({
      propIsAdminEditor: true,
      sessionActualRole: 'admin',
      sessionEffectiveRole: 'admin',
      previewRole: 'admin',
    });
    expect(adminFlags.isGuestMode).toBe(false);
    expect(adminFlags.isStudentMode).toBe(false);
    expect(adminFlags.effectiveAdminEditor).toBe(true);
  });
});
