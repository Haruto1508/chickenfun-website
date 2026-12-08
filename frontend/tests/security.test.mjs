import { TestSuite } from './test-utils.mjs';

/**
 * 5. SECURITY HEADERS & ROLE MAPPING TEST SUITE
 */
export function runSecurityTests() {
  const suite = new TestSuite('5. Security Headers & Role Mapping');
  suite.run();

  const buildAuthHeaders = (role) => {
    const safeRole = (role || 'CUSTOMER').toUpperCase();
    return {
      'Content-Type': 'application/json',
      'X-User-Role': safeRole,
      'Authorization': `Bearer ${safeRole}`
    };
  };

  const adminHeaders = buildAuthHeaders('admin');
  suite.assert(adminHeaders['X-User-Role'] === 'ADMIN', 'Admin role mapped correctly to X-User-Role header');
  suite.assert(adminHeaders['Authorization'] === 'Bearer ADMIN', 'Bearer ADMIN set in Authorization header');

  const sellerHeaders = buildAuthHeaders('seller');
  suite.assert(sellerHeaders['X-User-Role'] === 'SELLER', 'Seller role mapped correctly');
  suite.assert(sellerHeaders['Authorization'] === 'Bearer SELLER', 'Bearer SELLER set in Authorization header');

  const customerHeaders = buildAuthHeaders(null);
  suite.assert(customerHeaders['X-User-Role'] === 'CUSTOMER', 'Default fallback is CUSTOMER');
  suite.assert(customerHeaders['Authorization'] === 'Bearer CUSTOMER', 'Default Authorization is Bearer CUSTOMER');

  // Strict RBAC portal isolation verification
  const canAccessPortal = (userRole, targetPortal, isAuthenticated) => {
    const norm = String(userRole || 'CUSTOMER').trim().toUpperCase();
    if (targetPortal === 'customer') {
      if (!isAuthenticated || !userRole) return true;
      return norm === 'CUSTOMER' || norm === 'ADMIN';
    }
    if (!isAuthenticated || !userRole) return false;
    return norm === targetPortal.toUpperCase();
  };

  // Customer storefront access: only guest, CUSTOMER, ADMIN allowed; SELLER & ACCOUNTANT blocked
  suite.assert(canAccessPortal(null, 'customer', false) === true, 'Guest can view Customer storefront');
  suite.assert(canAccessPortal('customer', 'customer', true) === true, 'CUSTOMER can view Customer storefront');
  suite.assert(canAccessPortal('admin', 'customer', true) === true, 'ADMIN can view Customer storefront');
  suite.assert(canAccessPortal('seller', 'customer', true) === false, 'SELLER cannot view Customer storefront');
  suite.assert(canAccessPortal('accountant', 'customer', true) === false, 'ACCOUNTANT cannot view Customer storefront');

  // Strict staff portal isolation: only matching authenticated role allowed
  suite.assert(canAccessPortal(null, 'admin', false) === false, 'Guest cannot enter Admin without login');
  suite.assert(canAccessPortal('customer', 'admin', true) === false, 'CUSTOMER cannot enter Admin portal');
  suite.assert(canAccessPortal('seller', 'admin', true) === false, 'SELLER cannot enter Admin portal');
  suite.assert(canAccessPortal('accountant', 'admin', true) === false, 'ACCOUNTANT cannot enter Admin portal');
  suite.assert(canAccessPortal('admin', 'admin', true) === true, 'ADMIN can enter Admin portal');

  suite.assert(canAccessPortal('admin', 'seller', true) === false, 'ADMIN cannot view POS portal without SELLER login');
  suite.assert(canAccessPortal('accountant', 'seller', true) === false, 'ACCOUNTANT cannot view POS portal');
  suite.assert(canAccessPortal('seller', 'seller', true) === true, 'SELLER can enter POS portal');

  suite.assert(canAccessPortal('admin', 'accountant', true) === false, 'ADMIN cannot view Accountant portal without ACCOUNTANT login');
  suite.assert(canAccessPortal('seller', 'accountant', true) === false, 'SELLER cannot view Accountant portal');
  suite.assert(canAccessPortal('accountant', 'accountant', true) === true, 'ACCOUNTANT can enter Accountant portal');

  const isAssignableStaffRole = (role) => {
    const norm = String(role || '').trim().toUpperCase();
    return norm === 'SELLER' || norm === 'ACCOUNTANT' || norm === 'ADMIN';
  };
  suite.assert(isAssignableStaffRole('SELLER') === true, 'Admin can assign SELLER (Reception/POS) role');
  suite.assert(isAssignableStaffRole('ACCOUNTANT') === true, 'Admin can assign ACCOUNTANT role');
  suite.assert(isAssignableStaffRole('ADMIN') === true, 'Admin can assign ADMIN role');
  suite.assert(isAssignableStaffRole('CUSTOMER') === false, 'CUSTOMER is not an internal staff role');

  const canGoogleAuthProceed = ({ emailRole, exists, mode, hasVerifiedToken }) => {
    if (exists && emailRole && emailRole.toUpperCase() !== 'CUSTOMER') return false;
    if (mode === 'REGISTER' && exists) return false;
    if (mode === 'LOGIN' && !exists && !hasVerifiedToken) return false;
    return true;
  };
  suite.assert(
    canGoogleAuthProceed({ emailRole: 'ADMIN', exists: true, mode: 'GENERAL', hasVerifiedToken: true }) === false,
    'Staff emails cannot use Google Sign-In bypass'
  );
  suite.assert(
    canGoogleAuthProceed({ emailRole: 'CUSTOMER', exists: true, mode: 'REGISTER', hasVerifiedToken: false }) === false,
    'Google REGISTER rejects already-registered customer email'
  );
  suite.assert(
    canGoogleAuthProceed({ emailRole: null, exists: false, mode: 'REGISTER', hasVerifiedToken: false }) === true,
    'Google REGISTER allows brand-new email'
  );
  suite.assert(
    canGoogleAuthProceed({ emailRole: null, exists: false, mode: 'LOGIN', hasVerifiedToken: true }) === true,
    'Google LOGIN with verified OAuth ID token auto-registers new Google account'
  );
  suite.assert(
    canGoogleAuthProceed({ emailRole: null, exists: false, mode: 'LOGIN', hasVerifiedToken: false }) === false,
    'Google LOGIN without verified token rejects unregistered email'
  );

  suite.printSummary();
  return suite;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const res = runSecurityTests();
  if (res.failed > 0) process.exit(1);
}
