/**
 * ==============================================================================
 * CHICKENFUN AUTOMATED SYSTEM TEST SUITE RUNNER
 * Orchestrates and executes modular test suites across all business domains.
 * ==============================================================================
 */

import { runAuthTests } from '../tests/auth.test.mjs';
import { runVoucherTests } from '../tests/voucher.test.mjs';
import { runLoyaltyPointsTests } from '../tests/loyalty-points.test.mjs';
import { runOrderPricingTests } from '../tests/order-pricing.test.mjs';
import { runSecurityTests } from '../tests/security.test.mjs';
import { runAddressTests } from '../tests/address.test.mjs';
import { runFinanceTests } from '../tests/finance.test.mjs';

const suites = [
  { name: 'auth', run: runAuthTests },
  { name: 'voucher', run: runVoucherTests },
  { name: 'points', run: runLoyaltyPointsTests },
  { name: 'order', run: runOrderPricingTests },
  { name: 'security', run: runSecurityTests },
  { name: 'address', run: runAddressTests },
  { name: 'finance', run: runFinanceTests }
];

const target = process.argv[2]?.toLowerCase();
const selectedSuites = target
  ? suites.filter(s => s.name.includes(target))
  : suites;

if (target && selectedSuites.length === 0) {
  console.error(`❌ No test suite matching "${target}". Available: ${suites.map(s => s.name).join(', ')}`);
  process.exit(1);
}

console.log(`\n======================================================`);
console.log(`🍗 CHICKENFUN - EXECUTING TEST SUITES (${selectedSuites.length})`);
console.log(`======================================================`);

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

for (const suiteObj of selectedSuites) {
  const result = suiteObj.run();
  totalTests += result.total;
  passedTests += result.passed;
  failedTests += result.failed;
}

console.log('\n======================================================');
console.log(`📊 MASTER TEST EXECUTION SUMMARY`);
console.log(`======================================================`);
console.log(`  Suites Executed:  ${selectedSuites.length}`);
console.log(`  Total Test Cases: ${totalTests}`);
console.log(`  Passed:           ${passedTests} ✅`);
console.log(`  Failed:           ${failedTests} ${failedTests > 0 ? '❌' : ''}`);
console.log(`  Success Rate:     ${Math.round((passedTests / totalTests) * 100)}%`);
console.log('======================================================\n');

if (failedTests > 0) {
  process.exit(1);
}
