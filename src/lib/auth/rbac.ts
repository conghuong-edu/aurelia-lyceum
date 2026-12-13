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

/**
 * Smart role-based redirect after successful sign-in / OAuth callback.
 * - Admin   -> /olympus
 * - Teacher -> /lyceum
 * - Student -> /lyceum/knowledge-tree
 * - Guest   -> /
 * Respects an explicit rawNext only when safe and permitted for the user's role.
 */
export function resolvePostLoginRedirect(
  role: UserRole,
  rawNext?: string | null
): string {
  const smartDefault =
    role === 'admin'
      ? '/olympus'
      : role === 'teacher'
        ? '/lyceum'
        : role === 'student'
          ? '/lyceum/knowledge-tree'
          : '/';

  const candidate = sanitizeNextPath(rawNext, '');
  if (!candidate || candidate === '/' || candidate === '/login') {
    return smartDefault;
  }

  // Enforce role boundaries on explicit redirect target
  if (
    (candidate.startsWith('/olympus') || candidate.startsWith('/admin')) &&
    role !== 'admin'
  ) {
    return smartDefault;
  }

  const isKnowledgeTree =
    candidate === '/lyceum/knowledge-tree' ||
    candidate.startsWith('/lyceum/knowledge-tree/');
  if (
    candidate.startsWith('/lyceum') &&
    !isKnowledgeTree &&
    role !== 'admin' &&
    role !== 'teacher'
  ) {
    return smartDefault;
  }

  return candidate;
}
