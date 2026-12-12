export const ADMIN_BASE = '/admin';

export function adminRoute(subPath = 'dashboard'): string {
  const clean = subPath.replace(/^\/+/, '');
  return clean ? `${ADMIN_BASE}/${clean}` : ADMIN_BASE;
}
