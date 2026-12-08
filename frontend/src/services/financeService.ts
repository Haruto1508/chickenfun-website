import {
  DailyRevenuePoint,
  FinanceSummary,
  Order,
  OrderTypeStat,
  PaymentMethodStat,
  PaymentStatus
} from '../types';
import { API_BASE_URL, getAuthHeaders, isMockEnabled } from './config';
import { MockStorage } from '../mock/mockStorage';

const toLocalYmd = (iso?: string): string => {
  if (!iso) return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' });
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' });
  }
  return d.toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' });
};

export const computeFinanceSummaryFromOrders = (
  orders: Order[],
  from?: string,
  to?: string
): FinanceSummary => {
  const filtered = orders.filter((o) => {
    if (!from && !to) return true;
    const d = toLocalYmd(o.createdAt);
    if (from && d < from) return false;
    if (to && d > to) return false;
    return true;
  });

  let grossSubtotal = 0;
  let netPaidRevenue = 0;
  let pendingReceivable = 0;
  let cancelledOrFailedAmount = 0;
  let totalVoucherDiscount = 0;
  let totalPointsDiscount = 0;
  let totalDiscount = 0;
  let totalTax = 0;
  let totalDeliveryFee = 0;
  let sepayReconciledAmount = 0;

  let paidOrders = 0;
  let pendingOrders = 0;
  let cancelledOrders = 0;
  let sepayReconciledCount = 0;

  const methodMap = new Map<string, PaymentMethodStat>(
    ['CASH', 'QR_TRANSFER', 'CARD'].map((m) => [
      m,
      { paymentMethod: m, orderCount: 0, totalAmount: 0, paidAmount: 0, pendingAmount: 0 }
    ])
  );

  const typeMap = new Map<string, OrderTypeStat>(
    ['DELIVERY', 'TAKEAWAY', 'DINE_IN'].map((t) => [
      t,
      { orderType: t, orderCount: 0, totalAmount: 0 }
    ])
  );

  const dailyMap = new Map<string, DailyRevenuePoint>();

  for (const o of filtered) {
    const status = (o.status || 'PENDING').toUpperCase();
    const payStatus = (o.paymentStatus || 'PENDING').toUpperCase();
    const payMethod = (o.paymentMethod || 'CASH').toUpperCase();
    const orderType = (o.orderType || 'DELIVERY').toUpperCase();

    const amount = Number(o.totalAmount || 0);
    const subtotal = Number(o.subtotal || 0);
    const voucherDisc = Number(o.voucherDiscount || 0);
    const pointsDisc = Number(o.pointsDiscount || 0);
    const discount = Number(o.discount || 0) || voucherDisc + pointsDisc;
    const tax = Number(o.tax || 0);
    const deliveryFee = Number(o.deliveryFee || 0);

    const isCancelled = status === 'CANCELLED';
    const isFailed = !isCancelled && payStatus === 'FAILED';
    const isPaid = !isCancelled && payStatus === 'PAID';

    if (isCancelled || isFailed) {
      if (isCancelled) cancelledOrders++;
      cancelledOrFailedAmount += amount;
      continue;
    }

    grossSubtotal += subtotal;
    totalVoucherDiscount += voucherDisc;
    totalPointsDiscount += pointsDisc;
    totalDiscount += discount;
    totalTax += tax;
    totalDeliveryFee += deliveryFee;

    if (isPaid) {
      paidOrders++;
      netPaidRevenue += amount;
      if (o.sepayTransactionId) {
        sepayReconciledCount++;
        sepayReconciledAmount += amount;
      }
    } else {
      pendingOrders++;
      pendingReceivable += amount;
    }

    const mStat = methodMap.get(payMethod) || {
      paymentMethod: payMethod,
      orderCount: 0,
      totalAmount: 0,
      paidAmount: 0,
      pendingAmount: 0
    };
    mStat.orderCount += 1;
    mStat.totalAmount += amount;
    if (isPaid) mStat.paidAmount += amount;
    else mStat.pendingAmount += amount;
    methodMap.set(payMethod, mStat);

    const tStat = typeMap.get(orderType) || {
      orderType,
      orderCount: 0,
      totalAmount: 0
    };
    tStat.orderCount += 1;
    tStat.totalAmount += amount;
    typeMap.set(orderType, tStat);

    const day = toLocalYmd(o.createdAt);
    const dStat = dailyMap.get(day) || {
      date: day,
      orderCount: 0,
      paidRevenue: 0,
      pendingRevenue: 0,
      discountTotal: 0
    };
    dStat.orderCount += 1;
    dStat.discountTotal += discount;
    if (isPaid) dStat.paidRevenue += amount;
    else dStat.pendingRevenue += amount;
    dailyMap.set(day, dStat);
  }

  const activeCount = paidOrders + pendingOrders;
  const averageOrderValue =
    activeCount > 0 ? Math.round((netPaidRevenue + pendingReceivable) / activeCount) : 0;

  const dailyRevenue = Array.from(dailyMap.values()).sort((a, b) => a.date.localeCompare(b.date));

  return {
    grossSubtotal,
    netPaidRevenue,
    pendingReceivable,
    cancelledOrFailedAmount,
    totalVoucherDiscount,
    totalPointsDiscount,
    totalDiscount,
    totalTax,
    totalDeliveryFee,
    averageOrderValue,
    totalOrders: filtered.length,
    paidOrders,
    pendingOrders,
    cancelledOrders,
    sepayReconciledCount,
    sepayReconciledAmount,
    paymentMethodBreakdown: Array.from(methodMap.values()),
    orderTypeBreakdown: Array.from(typeMap.values()),
    dailyRevenue
  };
};

const escapeCsv = (val: unknown): string => {
  const s = val === null || val === undefined ? '' : String(val);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
};

export const exportFinanceLedgerCsv = (orders: Order[], filename = 'chickenfun-finance-ledger.csv'): void => {
  const headers = [
    'STT',
    'Mã đơn hàng',
    'Mã chuyển khoản (SePay)',
    'Mã GD SePay',
    'Ngày tạo',
    'Ngày thanh toán',
    'Kênh bán hàng',
    'Khách hàng',
    'Số điện thoại',
    'Phương thức thanh toán',
    'Tạm tính (VND)',
    'Thuế VAT (VND)',
    'Phí giao hàng (VND)',
    'Giảm Voucher (VND)',
    'Giảm Điểm (VND)',
    'Tổng cộng (VND)',
    'Trạng thái đơn',
    'Trạng thái thanh toán'
  ];

  const rows = orders.map((o, idx) => [
    idx + 1,
    o.orderNumber,
    o.paymentCode || '',
    o.sepayTransactionId || '',
    o.createdAt,
    o.paidAt || '',
    o.orderType,
    o.customerName,
    o.customerPhone || '',
    o.paymentMethod,
    o.subtotal || 0,
    o.tax || 0,
    o.deliveryFee || 0,
    o.voucherDiscount || 0,
    o.pointsDiscount || 0,
    o.totalAmount || 0,
    o.status,
    o.paymentStatus
  ]);

  const csvContent =
    '\uFEFF' +
    [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const financeService = {
  async getSummary(ordersFallback: Order[], from?: string, to?: string): Promise<FinanceSummary> {
    if (isMockEnabled()) {
      return Promise.resolve(computeFinanceSummaryFromOrders(ordersFallback, from, to));
    }
    try {
      const params = new URLSearchParams();
      if (from) params.set('from', from);
      if (to) params.set('to', to);
      const qs = params.toString() ? `?${params.toString()}` : '';
      const res = await fetch(`${API_BASE_URL}/finance/summary${qs}`, {
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const json = await res.json();
      return json.data !== undefined ? json.data : json;
    } catch (err) {
      console.warn('API error, computing finance summary from local orders:', err);
      return computeFinanceSummaryFromOrders(ordersFallback, from, to);
    }
  },

  async reconcilePaymentStatus(orderId: string, paymentStatus: PaymentStatus): Promise<Order | null> {
    if (isMockEnabled()) {
      return Promise.resolve(MockStorage.reconcilePaymentStatus(orderId, paymentStatus));
    }
    const res = await fetch(`${API_BASE_URL}/finance/orders/${encodeURIComponent(orderId)}/reconcile`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ paymentStatus })
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => null);
      throw new Error(errorData?.message || `HTTP error! status: ${res.status}`);
    }
    const json = await res.json();
    return json.data !== undefined ? json.data : json;
  }
};
