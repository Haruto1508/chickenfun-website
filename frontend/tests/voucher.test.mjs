import { TestSuite } from './test-utils.mjs';

/**
 * 2. VOUCHER DISCOUNT CALCULATION TEST SUITE
 */
export function runVoucherTests() {
  const suite = new TestSuite('2. Voucher Calculation & Discount Rules');
  suite.run();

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
  suite.assert(!calculateVoucherDiscount(welcomeVoucher, 100000).valid, 'WELCOME20 rejected when subtotal < 120k');

  // Case 2: Subtotal = 150,000 -> 20% = 30k (< 40k max) -> Discount 30,000
  const res2 = calculateVoucherDiscount(welcomeVoucher, 150000);
  suite.assert(res2.valid && res2.discount === 30000, 'WELCOME20 gives exactly 30k discount for 150k subtotal');

  // Case 3: Subtotal = 300,000 -> 20% = 60k (> 40k max) -> Capped at 40,000
  const res3 = calculateVoucherDiscount(welcomeVoucher, 300000);
  suite.assert(res3.valid && res3.discount === 40000, 'WELCOME20 properly caps discount at 40k max for 300k subtotal');

  // Case 4: Fixed voucher
  const fixedVoucher = {
    code: 'CHICKEN50K',
    discountType: 'FIXED',
    discountValue: 50000,
    minOrderAmount: 180000
  };
  const resFixed = calculateVoucherDiscount(fixedVoucher, 200000);
  suite.assert(resFixed.valid && resFixed.discount === 50000, 'CHICKEN50K gives flat 50,000 VND discount');

  // Case 5: Fixed voucher when subtotal < minOrderAmount
  suite.assert(!calculateVoucherDiscount(fixedVoucher, 150000).valid, 'CHICKEN50K rejected when subtotal < 180k');

  suite.printSummary();
  return suite;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const res = runVoucherTests();
  if (res.failed > 0) process.exit(1);
}
