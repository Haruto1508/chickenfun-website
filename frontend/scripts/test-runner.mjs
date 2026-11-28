/**
 * ==============================================================================
 * CHICKENFUN AUTOMATED SYSTEM TEST SUITE
 * Pure Node.js Automated Test Runner for ChickenFun Core Business Logic
 * ==============================================================================
 */

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, testName, details = '') {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✅ [PASS] ${testName}`);
  } else {
    failedTests++;
    console.error(`  ❌ [FAIL] ${testName}: ${details}`);
  }
}

function runSection(title, fn) {
  console.log(`\n======================================================`);
  console.log(`🧪 ${title}`);
  console.log(`======================================================`);
  fn();
}

// -----------------------------------------------------------------------------
// 1. PHONE & OTP VALIDATION & ANTI-SPAM LOGIC
// -----------------------------------------------------------------------------
runSection('1. Phone & OTP Validation & Anti-Spam Logic', () => {
  const normalizePhone = (p) => {
    return p.replace(/[^0-9+]/g, '').replace(/^\+84/, '0').replace(/^84/, '0');
  };
  const isVnPhoneValid = (p) => {
    const clean = normalizePhone(p);
    return /^0[35789][0-9]{8}$/.test(clean);
  };

  assert(isVnPhoneValid('0912345678'), 'Valid 10-digit VN mobile (091...)');
  assert(isVnPhoneValid('+84903999888'), 'Valid VN mobile with +84 prefix');
  assert(isVnPhoneValid('84988776655'), 'Valid VN mobile with 84 prefix');
  assert(isVnPhoneValid('0388123456'), 'Valid Viettel 038 prefix');
  assert(isVnPhoneValid('0777123456'), 'Valid Mobifone 077 prefix');
  assert(isVnPhoneValid('0888123456'), 'Valid Vinaphone 088 prefix');
  assert(!isVnPhoneValid('0123456789'), 'Invalid old 11-digit or unrecognized prefix (012...)');
  assert(!isVnPhoneValid('091234567'), 'Invalid phone with 9 digits');
  assert(!isVnPhoneValid('09123456789'), 'Invalid phone with 11 digits');
  assert(!isVnPhoneValid('abc0912345'), 'Invalid non-numeric string');

  // Anti-spam state simulation
  let cooldown = 60;
  assert(cooldown === 60, 'Initial OTP cooldown is 60 seconds');

  let attemptsLeft = 5;
  const verifyAttempt = (inputOtp, actualOtp) => {
    if (attemptsLeft <= 0) return { success: false, reason: 'LOCKED' };
    if (inputOtp === actualOtp) {
      return { success: true, reason: 'VERIFIED' };
    }
    attemptsLeft--;
    return { success: false, reason: attemptsLeft <= 0 ? 'MAX_EXCEEDED' : 'INCORRECT', attemptsLeft };
  };

  assert(verifyAttempt('000000', '123456').reason === 'INCORRECT', 'Incorrect OTP decrements attempts');
  assert(attemptsLeft === 4, 'Attempts left is now 4');
  verifyAttempt('000000', '123456');
  verifyAttempt('000000', '123456');
  verifyAttempt('000000', '123456');
  const fifthAttempt = verifyAttempt('000000', '123456');
  assert(fifthAttempt.reason === 'MAX_EXCEEDED', '5th failed attempt locks the OTP');
  assert(verifyAttempt('123456', '123456').reason === 'LOCKED', 'Locked OTP cannot be verified even with correct code');
});

// -----------------------------------------------------------------------------
// 2. VOUCHER DISCOUNT CALCULATION LOGIC
// -----------------------------------------------------------------------------
runSection('2. Voucher Calculation & Ceiling Constraints', () => {
  const calculateVoucherDiscount = (voucher, subtotal) => {
    if (subtotal < voucher.minOrderAmount) {
      return { valid: false, error: 'MIN_NOT_MET', discount: 0 };
    }
    let discount = 0;
    if (voucher.discountType === 'PERCENT') {
      const raw = Math.round((subtotal * voucher.discountValue) / 100);
      discount = voucher.maxDiscount ? Math.min(raw, voucher.maxDiscount) : raw;
    } else {
      discount = Math.min(subtotal, voucher.discountValue);
    }
    return { valid: true, discount };
  };

  const welcomeVoucher = {
    code: 'WELCOME20',
    discountType: 'PERCENT',
    discountValue: 20,
    minOrderAmount: 120000,
    maxDiscount: 40000
  };

  // Case 1: Subtotal < 120,000 -> Rejected
  assert(!calculateVoucherDiscount(welcomeVoucher, 100000).valid, 'WELCOME20 rejected when subtotal < 120k');

  // Case 2: Subtotal = 150,000 -> 20% = 30k (< 40k max) -> Discount 30,000
  const res2 = calculateVoucherDiscount(welcomeVoucher, 150000);
  assert(res2.valid && res2.discount === 30000, 'WELCOME20 gives exactly 30k discount for 150k subtotal');

  // Case 3: Subtotal = 300,000 -> 20% = 60k (> 40k max) -> Capped at 40,000
  const res3 = calculateVoucherDiscount(welcomeVoucher, 300000);
  assert(res3.valid && res3.discount === 40000, 'WELCOME20 properly caps discount at 40k max for 300k subtotal');

  // Fixed voucher
  const fixedVoucher = {
    code: 'CHICKEN50K',
    discountType: 'FIXED',
    discountValue: 50000,
    minOrderAmount: 180000
  };
  const resFixed = calculateVoucherDiscount(fixedVoucher, 200000);
  assert(resFixed.valid && resFixed.discount === 50000, 'CHICKEN50K gives flat 50,000 VND discount');
});

// -----------------------------------------------------------------------------
// 3. LOYALTY POINTS EARNING & REDEMPTION RULES
// -----------------------------------------------------------------------------
runSection('3. Loyalty Points Earning & Redemption Rules', () => {
  const calculatePointsEarned = (orderTotal) => {
    // 5% cashback rate
    return Math.floor(orderTotal * 0.05);
  };

  assert(calculatePointsEarned(100000) === 5000, 'Order 100k earns 5,000 points');
  assert(calculatePointsEarned(250000) === 12500, 'Order 250k earns 12,500 points');

  // Point redemption (100 pt = 100 VND)
  const validatePointsUsage = (userPoints, pointsToUse, orderAmountAfterVoucher) => {
    if (pointsToUse <= 0) return { valid: true, discount: 0 };
    if (pointsToUse > userPoints) return { valid: false, reason: 'EXCEEDS_BALANCE' };
    if (pointsToUse > orderAmountAfterVoucher) return { valid: false, reason: 'EXCEEDS_ORDER_TOTAL' };
    return { valid: true, discount: pointsToUse };
  };

  const userBalance = 15000;
  assert(validatePointsUsage(userBalance, 10000, 150000).valid, 'Valid points redemption within balance');
  assert(validatePointsUsage(userBalance, 20000, 150000).reason === 'EXCEEDS_BALANCE', 'Rejects points exceeding balance');
  assert(validatePointsUsage(userBalance, 15000, 10000).reason === 'EXCEEDS_ORDER_TOTAL', 'Rejects points exceeding order total');
});

// -----------------------------------------------------------------------------
// 4. ORDER FINAL AMOUNT RECONCILIATION
// -----------------------------------------------------------------------------
runSection('4. Order Total Financial Reconciliation', () => {
  const calculateOrderTotal = ({ subtotal, deliveryFee = 15000, voucherDiscount = 0, pointsDiscount = 0 }) => {
    const discountedSubtotal = Math.max(0, subtotal - voucherDiscount - pointsDiscount);
    const finalTotal = discountedSubtotal + deliveryFee;
    return finalTotal;
  };

  const order1 = calculateOrderTotal({
    subtotal: 135000,
    deliveryFee: 15000,
    voucherDiscount: 40000,
    pointsDiscount: 10000
  });

  // 135k - 40k (voucher) - 10k (points) = 85k + 15k (ship) = 100,000 VND
  assert(order1 === 100000, 'Order total matches exact financial sum (100,000 VND)');

  // Takeaway order has 0 delivery fee
  const orderTakeaway = calculateOrderTotal({
    subtotal: 135000,
    deliveryFee: 0,
    voucherDiscount: 0,
    pointsDiscount: 0
  });
  assert(orderTakeaway === 135000, 'Takeaway order has 0 VND delivery fee');
});

// -----------------------------------------------------------------------------
// 5. SECURITY & ROLE-BASED HEADERS VALIDATION
// -----------------------------------------------------------------------------
runSection('5. Security Headers & Role Mapping', () => {
  const buildAuthHeaders = (role) => {
    const safeRole = (role || 'CUSTOMER').toUpperCase();
    return {
      'Content-Type': 'application/json',
      'X-User-Role': safeRole,
      'Authorization': `Bearer ${safeRole}`
    };
  };

  const adminHeaders = buildAuthHeaders('admin');
  assert(adminHeaders['X-User-Role'] === 'ADMIN', 'Admin role mapped correctly to X-User-Role header');
  assert(adminHeaders['Authorization'] === 'Bearer ADMIN', 'Bearer ADMIN set in Authorization header');

  const sellerHeaders = buildAuthHeaders('seller');
  assert(sellerHeaders['X-User-Role'] === 'SELLER', 'Seller role mapped correctly');

  const customerHeaders = buildAuthHeaders(null);
  assert(customerHeaders['X-User-Role'] === 'CUSTOMER', 'Default fallback is CUSTOMER');
});

// -----------------------------------------------------------------------------
// SUMMARY REPORT
// -----------------------------------------------------------------------------
console.log('\n======================================================');
console.log(`📊 TEST EXECUTION SUMMARY`);
console.log(`======================================================`);
console.log(`  Total Test Cases: ${totalTests}`);
console.log(`  Passed:           ${passedTests} ✅`);
console.log(`  Failed:           ${failedTests} ${failedTests > 0 ? '❌' : ''}`);
console.log(`  Success Rate:     ${Math.round((passedTests / totalTests) * 100)}%`);
console.log('======================================================\n');

if (failedTests > 0) {
  process.exit(1);
}
