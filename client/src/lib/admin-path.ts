export const ADMIN_SLUG = (
  process.env.NEXT_PUBLIC_ADMIN_PATH || 'nk-9f4a8c2e7b1d'
).replace(/^\/+|\/+$/g, '');

export const ADMIN_BASE = `/${ADMIN_SLUG}`;

export function adminRoute(subPath = 'dashboard'): string {
  const clean = subPath.replace(/^\/+/, '');
  return clean ? `${ADMIN_BASE}/${clean}` : ADMIN_BASE;
}
