import { TestSuite } from './test-utils.mjs';

/**
 * 7. ACCOUNTANT FINANCIAL RECONCILIATION & REVENUE STATS TEST SUITE
 */
export function runFinanceTests() {
  const suite = new TestSuite('7. Accountant Finance & Revenue Reconciliation');
  suite.run();

  const summarizeLedger = (orders) => {
    let paidRevenue = 0;
    let pendingReceivable = 0;
    let cancelledAmount = 0;
    let totalDiscount = 0;
    let sepayCount = 0;

    for (const o of orders) {
      if (o.status === 'CANCELLED' || o.paymentStatus === 'FAILED') {
        cancelledAmount += o.totalAmount;
        continue;
      }
      totalDiscount += o.discount || 0;
      if (o.paymentStatus === 'PAID') {
        paidRevenue += o.totalAmount;
        if (o.sepayTransactionId) sepayCount += 1;
      } else {
        pendingReceivable += o.totalAmount;
      }
    }

    return { paidRevenue, pendingReceivable, cancelledAmount, totalDiscount, sepayCount };
  };

  const sampleOrders = [
    {
      orderNumber: 'JB-20261208-101',
      status: 'COMPLETED',
      paymentMethod: 'QR_TRANSFER',
      paymentStatus: 'PAID',
      sepayTransactionId: 9001,
      discount: 30000,
      totalAmount: 201000
    },
    {
      orderNumber: 'POS-20261208-102',
      status: 'PREPARING',
      paymentMethod: 'CASH',
      paymentStatus: 'PENDING',
      discount: 0,
      totalAmount: 108000
    },
    {
      orderNumber: 'JB-20261208-103',
      status: 'CANCELLED',
      paymentMethod: 'CASH',
      paymentStatus: 'PENDING',
      discount: 10000,
      totalAmount: 50000
    }
  ];

  const stats = summarizeLedger(sampleOrders);

  suite.assert(stats.paidRevenue === 201000, 'Paid revenue excludes pending and cancelled orders');
  suite.assert(stats.pendingReceivable === 108000, 'Pending receivable counts unpaid non-cancelled orders');
  suite.assert(stats.cancelledAmount === 50000, 'Cancelled order amount tracked separately');
  suite.assert(stats.totalDiscount === 30000, 'Discount total ignores cancelled orders');
  suite.assert(stats.sepayCount === 1, 'SePay reconciled count tracks orders with transaction ID');

  const canReconcileOrder = (order, nextStatus) => {
    if (!['PENDING', 'PAID', 'FAILED'].includes(nextStatus)) return false;
    if (order.status === 'CANCELLED' && nextStatus === 'PAID') return false;
    return true;
  };

  suite.assert(canReconcileOrder(sampleOrders[1], 'PAID'), 'Pending COD order can be reconciled to PAID');
  suite.assert(!canReconcileOrder(sampleOrders[2], 'PAID'), 'Cancelled order cannot be reconciled to PAID');

  suite.printSummary();
  return suite;
}
