export const PROTECTED_ROUTE_PREFIXES = ['/lyceum', '/olympus', '/admin'] as const;
export const PUBLIC_DEMO_ROUTE_PREFIXES = ['/lyceum/knowledge-tree'] as const;

/**
 * Returns true if an unauthenticated Guest must be redirected to /login.
 * Keeps /lyceum/knowledge-tree open in Demo mode while protecting /olympus, /admin,
 * and all other internal /lyceum/* authoring routes.
 */
export function isRouteProtectedForGuest(pathname: string): boolean {
  const isPublicDemo = PUBLIC_DEMO_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(prefix + '/')
  );
  if (isPublicDemo) return false;

  return PROTECTED_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(prefix + '/')
  );
}
