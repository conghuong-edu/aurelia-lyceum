import { describe, expect, it } from 'vitest';
import { canAccessZone, getDefaultHomeForRole, sanitizeNextPath } from '@/lib/auth/rbac';

describe('Aurelia Lyceum RBAC Matrix', () => {
  it('allows all roles to view /realm (guest in demo mode, users in real mode)', () => {
    expect(canAccessZone('guest', 'realm')).toBe(true);
    expect(canAccessZone('student', 'realm')).toBe(true);
    expect(canAccessZone('teacher', 'realm')).toBe(true);
    expect(canAccessZone('admin', 'realm')).toBe(true);
  });

  it('restricts /lyceum strictly to teacher and admin', () => {
    expect(canAccessZone('guest', 'lyceum')).toBe(false);
    expect(canAccessZone('student', 'lyceum')).toBe(false);
    expect(canAccessZone('teacher', 'lyceum')).toBe(true);
    expect(canAccessZone('admin', 'lyceum')).toBe(true);
  });

  it('restricts /olympus strictly to admin', () => {
    expect(canAccessZone('guest', 'olympus')).toBe(false);
    expect(canAccessZone('student', 'olympus')).toBe(false);
    expect(canAccessZone('teacher', 'olympus')).toBe(false);
    expect(canAccessZone('admin', 'olympus')).toBe(true);
  });

  it('sanitizes next redirect path against open-redirect attacks', () => {
    expect(sanitizeNextPath('/lyceum')).toBe('/lyceum');
    expect(sanitizeNextPath('https://evil.example')).toBe('/realm');
    expect(sanitizeNextPath('//evil.example/phish')).toBe('/realm');
    expect(sanitizeNextPath('/\\evil')).toBe('/realm');
    expect(sanitizeNextPath(undefined)).toBe('/realm');
  });

  it('routes roles to their expected default home', () => {
    expect(getDefaultHomeForRole('admin')).toBe('/olympus');
    expect(getDefaultHomeForRole('teacher')).toBe('/lyceum');
    expect(getDefaultHomeForRole('student')).toBe('/realm');
  });
});
