export type UserRole = 'guest' | 'student' | 'teacher' | 'admin';
export type AppZone = 'realm' | 'lyceum' | 'olympus';

export function canAccessZone(role: UserRole, zone: AppZone): boolean {
  if (zone === 'realm') return true;
  if (zone === 'lyceum') return role === 'teacher' || role === 'admin';
  if (zone === 'olympus') return role === 'admin';
  return false;
}

export function getDefaultHomeForRole(role: UserRole): string {
  if (role === 'admin') return '/olympus';
  if (role === 'teacher') return '/lyceum';
  return '/realm';
}

export function sanitizeNextPath(rawNext: string | null | undefined, fallback = '/realm'): string {
  if (!rawNext || typeof rawNext !== 'string') return fallback;
  const trimmed = rawNext.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) {
    return fallback;
  }
  return trimmed;
}
