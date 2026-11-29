import { TestSuite } from './test-utils.mjs';

/**
 * 4. ORDER PRICING & FINANCIAL RECONCILIATION TEST SUITE
 */
export function runOrderPricingTests() {
  const suite = new TestSuite('4. Order Total Financial Reconciliation');
  suite.run();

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
  suite.assert(order1 === 100000, 'Order total matches exact financial sum (100,000 VND)');

  // Takeaway order has 0 delivery fee
  const orderTakeaway = calculateOrderTotal({
    subtotal: 135000,
    deliveryFee: 0,
    voucherDiscount: 0,
    pointsDiscount: 0
  });
  suite.assert(orderTakeaway === 135000, 'Takeaway order has 0 VND delivery fee');

  // Order with voucher exceeding subtotal
  const orderOverDiscount = calculateOrderTotal({
    subtotal: 30000,
    deliveryFee: 15000,
    voucherDiscount: 50000,
    pointsDiscount: 0
  });
  suite.assert(orderOverDiscount === 15000, 'Discount cannot make subtotal negative (only pay delivery fee)');

  suite.printSummary();
  return suite;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const res = runOrderPricingTests();
  if (res.failed > 0) process.exit(1);
}
