/**
 * =============================================================================
 * CHICKENFUN - FRONTEND UNIT TEST UTILITIES
 * =============================================================================
 */

export class TestSuite {
  constructor(suiteName) {
    this.suiteName = suiteName;
    this.total = 0;
    this.passed = 0;
    this.failed = 0;
    this.errors = [];
  }

  assert(condition, testName, details = '') {
    this.total++;
    if (condition) {
      this.passed++;
      console.log(`    ✅ [PASS] ${testName}`);
    } else {
      this.failed++;
      console.error(`    ❌ [FAIL] ${testName} ${details ? '(' + details + ')' : ''}`);
      this.errors.push({ testName, details });
    }
  }

  run() {
    console.log(`\n======================================================`);
    console.log(`📦 SUITE: ${this.suiteName}`);
    console.log(`======================================================`);
  }

  printSummary() {
    console.log(`  Tests: ${this.total} | Passed: ${this.passed} | Failed: ${this.failed}`);
    return this.failed === 0;
  }
}
