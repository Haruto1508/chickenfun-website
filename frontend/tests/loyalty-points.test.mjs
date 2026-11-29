import { TestSuite } from './test-utils.mjs';

/**
 * 3. LOYALTY POINTS EARNING & REDEMPTION TEST SUITE
 */
export function runLoyaltyPointsTests() {
  const suite = new TestSuite('3. Loyalty Points Earning & Redemption');
  suite.run();

  const calculatePointsEarned = (orderTotal) => {
    // 5% cashback rate
    return Math.floor(orderTotal * 0.05);
  };

  suite.assert(calculatePointsEarned(100000) === 5000, 'Order 100k earns 5,000 points');
  suite.assert(calculatePointsEarned(250000) === 12500, 'Order 250k earns 12,500 points');
  suite.assert(calculatePointsEarned(72000) === 3600, 'Order 72k earns 3,600 points');

  // Point redemption (100 pt = 100 VND)
  const validatePointsUsage = (userPoints, pointsToUse, orderAmountAfterVoucher) => {
    if (pointsToUse <= 0) return { valid: true, discount: 0 };
    if (pointsToUse > userPoints) return { valid: false, reason: 'EXCEEDS_BALANCE' };
    if (pointsToUse > orderAmountAfterVoucher) return { valid: false, reason: 'EXCEEDS_ORDER_TOTAL' };
    return { valid: true, discount: pointsToUse };
  };

  const userBalance = 15000;
  suite.assert(validatePointsUsage(userBalance, 10000, 150000).valid, 'Valid points redemption within balance');
  suite.assert(validatePointsUsage(userBalance, 0, 150000).valid, 'Zero points redemption is valid');
  suite.assert(validatePointsUsage(userBalance, 20000, 150000).reason === 'EXCEEDS_BALANCE', 'Rejects points exceeding balance');
  suite.assert(validatePointsUsage(userBalance, 15000, 10000).reason === 'EXCEEDS_ORDER_TOTAL', 'Rejects points exceeding order total');

  suite.printSummary();
  return suite;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const res = runLoyaltyPointsTests();
  if (res.failed > 0) process.exit(1);
}
