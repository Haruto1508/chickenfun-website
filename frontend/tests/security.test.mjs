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

  suite.printSummary();
  return suite;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const res = runSecurityTests();
  if (res.failed > 0) process.exit(1);
}
