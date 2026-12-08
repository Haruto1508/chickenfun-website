import { AppRole } from '../types';

export type NormalizedRole = 'CUSTOMER' | 'SELLER' | 'ADMIN' | 'ACCOUNTANT';

/**
 * Normalizes any role string (case-insensitive) into canonical uppercase form.
 */
export function normalizeRole(role?: string | null): NormalizedRole {
  const upper = String(role || 'CUSTOMER').trim().toUpperCase();
  if (upper === 'ADMIN') return 'ADMIN';
  if (upper === 'SELLER' || upper === 'STAFF_POS') return 'SELLER';
  if (upper === 'ACCOUNTANT') return 'ACCOUNTANT';
  return 'CUSTOMER';
}

/**
 * Enforces strict cross-role portal isolation:
 * - Customer storefront ('customer'): accessible by guests, CUSTOMER, and ADMIN only.
 *   SELLER and ACCOUNTANT cannot view customer pages.
 * - Staff portals ('admin', 'seller', 'accountant'): require an authenticated user
 *   whose normalized role strictly matches the target portal.
 */
export function canRoleAccessPortal(
  userRole: string | undefined | null,
  targetPortal: AppRole,
  isAuthenticated = Boolean(userRole)
): boolean {
  if (targetPortal === 'customer') {
    if (!isAuthenticated || !userRole) return true;
    const norm = normalizeRole(userRole);
    return norm === 'CUSTOMER' || norm === 'ADMIN';
  }

  if (!isAuthenticated || !userRole) {
    return false;
  }

  const norm = normalizeRole(userRole);
  if (targetPortal === 'admin') return norm === 'ADMIN';
  if (targetPortal === 'seller') return norm === 'SELLER';
  if (targetPortal === 'accountant') return norm === 'ACCOUNTANT';
  return false;
}

/**
 * Resolves the trusted X-User-Role header exclusively from the authenticated user's role.
 */
export function resolveHeaderRoleFromUser(user?: { role?: string | null } | null): NormalizedRole {
  if (!user || !user.role) return 'CUSTOMER';
  return normalizeRole(user.role);
}
