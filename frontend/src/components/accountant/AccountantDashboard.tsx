import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  DollarSign,
  Clock,
  Receipt,
  QrCode,
  Download,
  RefreshCw,
  Search,
  CheckCircle2,
  TrendingUp,
  CreditCard,
  Banknote,
  FileSpreadsheet,
  Calendar,
  AlertCircle,
  ShieldCheck
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { FinanceSummary, Order, PaymentStatus, SepayConfig } from '../../types';
import {
  computeFinanceSummaryFromOrders,
  exportFinanceLedgerCsv,
  financeService
} from '../../services/financeService';
import { orderService } from '../../services/orderService';
import { Pagination } from '../common/Pagination';
import { ConfirmModal } from '../common/ConfirmModal';

type AccountantTab = 'overview' | 'ledger' | 'sepay';
type DatePreset = 'all' | 'today' | '7d' | '30d' | 'custom';

const toYmd = (date: Date): string =>
  date.toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' });

const formatShortDate = (ymd: string): string => {
  const parts = ymd.split('-');
  if (parts.length !== 3) return ymd;
  return `${parts[2]}/${parts[1]}`;
};

export const AccountantDashboard: React.FC = () => {
  const {
    orders,
    isMock,
    refreshOrders,
    reconcileOrderPayment,
    formatCurrency,
    showNotification
  } = useStore();

  const [activeTab, setActiveTab] = useState<AccountantTab>('overview');
  const [datePreset, setDatePreset] = useState<DatePreset>('all');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const [summary, setSummary] = useState<FinanceSummary>(() =>
    computeFinanceSummaryFromOrders(orders)
  );
  const [sepayConfig, setSepayConfig] = useState<SepayConfig | null>(null);

  // Ledger filters & pagination
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [methodFilter, setMethodFilter] = useState<string>('ALL');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<string>('ALL');
  const [ledgerPage, setLedgerPage] = useState<number>(1);
  const [ledgerPageSize, setLedgerPageSize] = useState<number>(10);

  // Reconcile confirmation modal
  const [reconcileTarget, setReconcileTarget] = useState<{
    order: Order;
    nextPaymentStatus: PaymentStatus;
  } | null>(null);

  const applyDatePreset = (preset: DatePreset) => {
    setDatePreset(preset);
    setLedgerPage(1);
    const today = new Date();
    const todayStr = toYmd(today);

    if (preset === 'all') {
      setFromDate('');
      setToDate('');
    } else if (preset === 'today') {
      setFromDate(todayStr);
      setToDate(todayStr);
    } else if (preset === '7d') {
      const start = new Date(today);
      start.setDate(start.getDate() - 6);
      setFromDate(toYmd(start));
      setToDate(todayStr);
    } else if (preset === '30d') {
      const start = new Date(today);
      start.setDate(start.getDate() - 29);
      setFromDate(toYmd(start));
      setToDate(todayStr);
    }
  };

  const loadFinanceData = useCallback(async () => {
    const data = await financeService.getSummary(
      orders,
      fromDate || undefined,
      toDate || undefined
    );
    setSummary(data);
  }, [orders, fromDate, toDate]);

  useEffect(() => {
    let cancelled = false;
    financeService
      .getSummary(orders, fromDate || undefined, toDate || undefined)
      .then((data) => {
        if (!cancelled) setSummary(data);
      });
    return () => {
      cancelled = true;
    };
  }, [orders, fromDate, toDate]);

  useEffect(() => {
    orderService.getSepayConfig().then(setSepayConfig);
  }, [isMock]);

  const handleRefreshAll = async () => {
    setIsRefreshing(true);
    try {
      await refreshOrders();
      await loadFinanceData();
      showNotification('Đã đồng bộ số liệu tài chính mới nhất!', 'info');
    } finally {
      setIsRefreshing(false);
    }
  };

  // Filtered orders for Ledger & CSV export
  const dateFilteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (!fromDate && !toDate) return true;
      const d = o.createdAt
        ? new Date(o.createdAt).toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' })
        : toYmd(new Date());
      if (fromDate && d < fromDate) return false;
      if (toDate && d > toDate) return false;
      return true;
    });
  }, [orders, fromDate, toDate]);

  const ledgerOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return dateFilteredOrders.filter((o) => {
      if (methodFilter !== 'ALL' && o.paymentMethod !== methodFilter) return false;
      if (paymentStatusFilter !== 'ALL' && o.paymentStatus !== paymentStatusFilter) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        (o.paymentCode || '').toLowerCase().includes(q) ||
        String(o.sepayTransactionId || '').includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        (o.customerPhone || '').toLowerCase().includes(q)
      );
    });
  }, [dateFilteredOrders, methodFilter, paymentStatusFilter, searchQuery]);

  const sepayOrders = useMemo(
    () => dateFilteredOrders.filter((o) => o.paymentMethod === 'QR_TRANSFER'),
    [dateFilteredOrders]
  );

  const pagedLedgerOrders = useMemo(() => {
    const start = (ledgerPage - 1) * ledgerPageSize;
    return ledgerOrders.slice(start, start + ledgerPageSize);
  }, [ledgerOrders, ledgerPage, ledgerPageSize]);

  const maxDailyTotal = useMemo(() => {
    const maxVal = summary.dailyRevenue.reduce(
      (max, d) => Math.max(max, d.paidRevenue + d.pendingRevenue),
      0
    );
    return maxVal > 0 ? maxVal : 1;
  }, [summary.dailyRevenue]);

  const totalMethodRevenue = useMemo(
    () => summary.paymentMethodBreakdown.reduce((sum, m) => sum + m.totalAmount, 0),
    [summary.paymentMethodBreakdown]
  );

  const handleConfirmReconcile = async () => {
    if (!reconcileTarget) return;
    try {
      await reconcileOrderPayment(
        reconcileTarget.order.publicId || reconcileTarget.order.id,
        reconcileTarget.nextPaymentStatus
      );
      await loadFinanceData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Không thể đối soát thanh toán';
      showNotification(msg, 'error');
    } finally {
      setReconcileTarget(null);
    }
  };

  const handleExportCsv = () => {
    const suffix = fromDate || toDate ? `${fromDate || 'start'}_to_${toDate || 'now'}` : 'all';
    exportFinanceLedgerCsv(ledgerOrders, `chickenfun-so-cai-${suffix}.csv`);
    showNotification(`Đã xuất ${ledgerOrders.length} dòng giao dịch ra file CSV!`, 'success');
  };

  const getMethodLabel = (method: string) => {
    if (method === 'CASH') return 'Tiền mặt (COD/POS)';
    if (method === 'QR_TRANSFER') return 'VietQR / SePay';
    if (method === 'CARD') return 'Thẻ ngân hàng';
    return method;
  };

  const getOrderTypeLabel = (type: string) => {
    if (type === 'DELIVERY') return 'Giao tận nơi';
    if (type === 'TAKEAWAY') return 'Mang về';
    if (type === 'DINE_IN') return 'Ăn tại quán';
    return type;
  };

  return (
    <div className="py-7 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      {/* Top Heading + Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#1F1D1A] tracking-tight">
            Quản Lý & Thống Kê Tài Chính
          </h1>
          <p className="text-xs sm:text-sm text-[#736B63] mt-1">
            Theo dõi thực thu, công nợ chờ thu, khấu trừ khuyến mãi & đối soát giao dịch SePay VietQR
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRefreshAll}
            disabled={isRefreshing}
            className="cursor-pointer inline-flex items-center gap-1.5 bg-white hover:bg-stone-50 text-stone-800 border border-[#EFE9DE] px-3.5 py-2 rounded-xl text-xs font-bold shadow-2xs transition disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-emerald-600 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Làm mới số liệu</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="cursor-pointer inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-xs transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Xuất sổ cái CSV ({ledgerOrders.length})</span>
          </button>
        </div>
      </div>

      {/* Date Filter Bar */}
      <div className="bg-white rounded-2xl border border-[#EFE9DE] p-4 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-stone-500 mr-1">
            <Calendar className="w-3.5 h-3.5 text-emerald-600" />
            Kỳ báo cáo:
          </span>
          {(
            [
              { key: 'all', label: 'Toàn thời gian' },
              { key: 'today', label: 'Hôm nay' },
              { key: '7d', label: '7 ngày qua' },
              { key: '30d', label: '30 ngày qua' }
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => applyDatePreset(item.key)}
              className={`cursor-pointer px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                datePreset === item.key
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'bg-[#FAF7F2] text-stone-600 hover:bg-stone-200/70'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <label className="text-stone-500 font-semibold">Từ:</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => {
              setDatePreset('custom');
              setFromDate(e.target.value);
              setLedgerPage(1);
            }}
            className="px-2.5 py-1.5 rounded-xl border border-stone-200 bg-stone-50 text-stone-800 font-mono text-xs"
          />
          <label className="text-stone-500 font-semibold">Đến:</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => {
              setDatePreset('custom');
              setToDate(e.target.value);
              setLedgerPage(1);
            }}
            className="px-2.5 py-1.5 rounded-xl border border-stone-200 bg-stone-50 text-stone-800 font-mono text-xs"
          />
        </div>
      </div>

      {/* 4 Financial KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-[1.75rem] p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-[#EFE9DE] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-[#A39B91] uppercase tracking-wider">
              Thực Thu Đã Nhận (PAID)
            </span>
            <h3 className="text-2xl font-black text-emerald-700 mt-1 tracking-tight">
              {formatCurrency(summary.netPaidRevenue)}
            </h3>
            <p className="text-[11px] text-stone-500 mt-1">
              {summary.paidOrders} đơn đã thu • TB {formatCurrency(summary.averageOrderValue)}/đơn
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-[1.75rem] p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-[#EFE9DE] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-[#A39B91] uppercase tracking-wider">
              Công Nợ / Chờ Thu (PENDING)
            </span>
            <h3 className="text-2xl font-black text-amber-700 mt-1 tracking-tight">
              {formatCurrency(summary.pendingReceivable)}
            </h3>
            <p className="text-[11px] text-stone-500 mt-1">
              {summary.pendingOrders} đơn chờ thu (COD / QR)
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-[1.75rem] p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-[#EFE9DE] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-[#A39B91] uppercase tracking-wider">
              Giảm Giá & Thuế VAT
            </span>
            <h3 className="text-2xl font-black text-[#D9383A] mt-1 tracking-tight">
              {formatCurrency(summary.totalDiscount)}
            </h3>
            <p className="text-[11px] text-stone-500 mt-1">
              Thuế VAT: {formatCurrency(summary.totalTax)}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-red-50 text-[#D9383A] flex items-center justify-center shrink-0">
            <Receipt className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-[1.75rem] p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-[#EFE9DE] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-[#A39B91] uppercase tracking-wider">
              Đối Soát Tự Động SePay
            </span>
            <h3 className="text-2xl font-black text-blue-700 mt-1 tracking-tight">
              {formatCurrency(summary.sepayReconciledAmount)}
            </h3>
            <p className="text-[11px] text-stone-500 mt-1">
              {summary.sepayReconciledCount} giao dịch đã khớp webhook
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <QrCode className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#EFE9DE] pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`cursor-pointer px-4 py-2 rounded-xl text-xs font-black transition flex items-center gap-2 ${
            activeTab === 'overview'
              ? 'bg-[#18181B] text-white shadow-xs'
              : 'bg-white text-stone-600 border border-[#EFE9DE] hover:bg-stone-50'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          <span>Tổng Quan & Biểu Đồ</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('ledger')}
          className={`cursor-pointer px-4 py-2 rounded-xl text-xs font-black transition flex items-center gap-2 ${
            activeTab === 'ledger'
              ? 'bg-[#18181B] text-white shadow-xs'
              : 'bg-white text-stone-600 border border-[#EFE9DE] hover:bg-stone-50'
          }`}
        >
          <FileSpreadsheet className="w-3.5 h-3.5" />
          <span>Sổ Cái & Đối Soát Thu Tiền ({ledgerOrders.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('sepay')}
          className={`cursor-pointer px-4 py-2 rounded-xl text-xs font-black transition flex items-center gap-2 ${
            activeTab === 'sepay'
              ? 'bg-[#18181B] text-white shadow-xs'
              : 'bg-white text-stone-600 border border-[#EFE9DE] hover:bg-stone-50'
          }`}
        >
          <QrCode className="w-3.5 h-3.5" />
          <span>Đối Soát SePay VietQR ({sepayOrders.length})</span>
        </button>
      </div>

      {/* TAB 1: OVERVIEW & ANALYTICS */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Daily Revenue Bar Chart */}
          <div className="bg-white rounded-[2rem] border border-[#EFE9DE] p-6 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-black text-base text-[#1F1D1A]">
                  Biểu Đồ Doanh Thu Theo Ngày
                </h2>
                <p className="text-xs text-[#736B63]">
                  So sánh phần thực thu (xanh ngọc) và chờ thu (vàng hổ phách) theo từng ngày
                </p>
              </div>
              <div className="flex items-center gap-4 text-[11px] font-bold">
                <span className="inline-flex items-center gap-1.5 text-emerald-700">
                  <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" />
                  Đã thu (PAID)
                </span>
                <span className="inline-flex items-center gap-1.5 text-amber-700">
                  <span className="w-2.5 h-2.5 rounded-xs bg-amber-400" />
                  Chờ thu (PENDING)
                </span>
              </div>
            </div>

            {summary.dailyRevenue.length === 0 ? (
              <div className="py-12 text-center text-xs text-stone-400">
                Chưa có dữ liệu giao dịch trong khoảng thời gian đã chọn.
              </div>
            ) : (
              <div className="pt-4 overflow-x-auto">
                <div className="min-w-[460px] flex items-end gap-3 h-56 px-2 border-b border-stone-200 pb-2">
                  {summary.dailyRevenue.map((day) => {
                    const total = day.paidRevenue + day.pendingRevenue;
                    const paidPct = Math.round((day.paidRevenue / maxDailyTotal) * 100);
                    const pendingPct = Math.round((day.pendingRevenue / maxDailyTotal) * 100);
                    return (
                      <div
                        key={day.date}
                        className="flex-1 min-w-[44px] flex flex-col items-center h-full justify-end group relative"
                      >
                        {/* Hover Tooltip */}
                        <div className="hidden group-hover:block absolute -top-2 z-20 bg-stone-900 text-white text-[10px] rounded-xl px-2.5 py-1.5 shadow-lg whitespace-nowrap pointer-events-none">
                          <div className="font-bold">{day.date} ({day.orderCount} đơn)</div>
                          <div className="text-emerald-300">Đã thu: {formatCurrency(day.paidRevenue)}</div>
                          <div className="text-amber-300">Chờ thu: {formatCurrency(day.pendingRevenue)}</div>
                        </div>

                        <div className="text-[10px] font-bold text-stone-600 mb-1 truncate max-w-full">
                          {total >= 1000 ? `${Math.round(total / 1000)}k` : total}
                        </div>

                        <div className="w-full max-w-[38px] h-40 flex flex-col justify-end rounded-t-xl overflow-hidden bg-stone-100">
                          {pendingPct > 0 && (
                            <div
                              style={{ height: `${pendingPct}%` }}
                              className="w-full bg-amber-400 transition-all duration-300"
                            />
                          )}
                          {paidPct > 0 && (
                            <div
                              style={{ height: `${paidPct}%` }}
                              className="w-full bg-emerald-500 transition-all duration-300"
                            />
                          )}
                        </div>

                        <div className="text-[10px] font-mono font-bold text-stone-500 mt-1.5">
                          {formatShortDate(day.date)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Payment Method + P&L Mini Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Payment Method Breakdown */}
            <div className="lg:col-span-7 bg-white rounded-[2rem] border border-[#EFE9DE] p-6 shadow-2xs space-y-4">
              <h3 className="font-black text-sm text-[#1F1D1A] uppercase tracking-wider">
                Cơ Cấu Theo Phương Thức Thanh Toán
              </h3>

              <div className="space-y-4">
                {summary.paymentMethodBreakdown.map((m) => {
                  const pct =
                    totalMethodRevenue > 0
                      ? Math.round((m.totalAmount / totalMethodRevenue) * 100)
                      : 0;
                  return (
                    <div key={m.paymentMethod} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2 font-bold text-stone-800">
                          {m.paymentMethod === 'CASH' && <Banknote className="w-4 h-4 text-amber-600" />}
                          {m.paymentMethod === 'QR_TRANSFER' && <QrCode className="w-4 h-4 text-blue-600" />}
                          {m.paymentMethod === 'CARD' && <CreditCard className="w-4 h-4 text-purple-600" />}
                          <span>{getMethodLabel(m.paymentMethod)}</span>
                          <span className="text-[11px] font-normal text-stone-400">
                            ({m.orderCount} đơn • {pct}%)
                          </span>
                        </div>
                        <span className="font-black text-stone-900">
                          {formatCurrency(m.totalAmount)}
                        </span>
                      </div>
                      <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
                        <div
                          style={{ width: `${pct}%` }}
                          className={`h-full rounded-full ${
                            m.paymentMethod === 'QR_TRANSFER'
                              ? 'bg-blue-500'
                              : m.paymentMethod === 'CARD'
                              ? 'bg-purple-500'
                              : 'bg-amber-500'
                          }`}
                        />
                      </div>
                      <div className="flex justify-between text-[11px] text-stone-500">
                        <span>Đã thu: <strong className="text-emerald-700">{formatCurrency(m.paidAmount)}</strong></span>
                        <span>Chờ thu: <strong className="text-amber-700">{formatCurrency(m.pendingAmount)}</strong></span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* P&L Accounting Statement */}
            <div className="lg:col-span-5 bg-white rounded-[2rem] border border-[#EFE9DE] p-6 shadow-2xs space-y-4">
              <h3 className="font-black text-sm text-[#1F1D1A] uppercase tracking-wider">
                Bảng Cân Đối Doanh Thu & Khấu Trừ
              </h3>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between py-1.5 border-b border-stone-100">
                  <span className="text-stone-600">Doanh thu gộp món ăn (Subtotal)</span>
                  <strong className="text-stone-900">{formatCurrency(summary.grossSubtotal)}</strong>
                </div>
                <div className="flex justify-between py-1.5 border-b border-stone-100">
                  <span className="text-stone-600">Thuế GTGT (VAT)</span>
                  <strong className="text-stone-900">+{formatCurrency(summary.totalTax)}</strong>
                </div>
                <div className="flex justify-between py-1.5 border-b border-stone-100">
                  <span className="text-stone-600">Phí vận chuyển thu hộ</span>
                  <strong className="text-stone-900">+{formatCurrency(summary.totalDeliveryFee)}</strong>
                </div>
                <div className="flex justify-between py-1.5 border-b border-stone-100 text-[#D9383A]">
                  <span>Khấu trừ Voucher khuyến mãi</span>
                  <strong>-{formatCurrency(summary.totalVoucherDiscount)}</strong>
                </div>
                <div className="flex justify-between py-1.5 border-b border-stone-100 text-amber-700">
                  <span>Khấu trừ Điểm thành viên</span>
                  <strong>-{formatCurrency(summary.totalPointsDiscount)}</strong>
                </div>
                <div className="flex justify-between py-1.5 border-b border-stone-100 text-stone-500">
                  <span>Đơn đã hủy / Lỗi ({summary.cancelledOrders} đơn)</span>
                  <span>{formatCurrency(summary.cancelledOrFailedAmount)}</span>
                </div>
                <div className="flex justify-between pt-2 text-sm font-black text-emerald-700">
                  <span>Tổng Thực Thu Đã Xác Nhận</span>
                  <span>{formatCurrency(summary.netPaidRevenue)}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-stone-100 space-y-2">
                <div className="text-[11px] font-bold text-stone-500 uppercase">
                  Theo kênh bán hàng
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {summary.orderTypeBreakdown.map((t) => (
                    <div
                      key={t.orderType}
                      className="bg-[#FAF7F2] rounded-xl p-2.5 border border-[#EFE9DE] text-center"
                    >
                      <div className="text-[10px] font-bold text-stone-500">
                        {getOrderTypeLabel(t.orderType)}
                      </div>
                      <div className="text-xs font-black text-stone-900 mt-0.5">
                        {formatCurrency(t.totalAmount)}
                      </div>
                      <div className="text-[10px] text-stone-400">{t.orderCount} đơn</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TRANSACTION LEDGER & MANUAL RECONCILIATION */}
      {activeTab === 'ledger' && (
        <div className="bg-white rounded-[2rem] border border-[#EFE9DE] p-6 shadow-2xs space-y-4">
          {/* Search & Filter Row */}
          <div className="flex flex-col md:flex-row gap-3 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setLedgerPage(1);
                }}
                placeholder="Tìm mã đơn, mã CK CF..., mã GD SePay, tên/SĐT khách..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-200 bg-stone-50 text-xs focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <select
                value={methodFilter}
                onChange={(e) => {
                  setMethodFilter(e.target.value);
                  setLedgerPage(1);
                }}
                className="px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 text-xs font-bold text-stone-700"
              >
                <option value="ALL">Tất cả PTTT</option>
                <option value="CASH">Tiền mặt</option>
                <option value="QR_TRANSFER">VietQR / SePay</option>
                <option value="CARD">Thẻ</option>
              </select>

              <select
                value={paymentStatusFilter}
                onChange={(e) => {
                  setPaymentStatusFilter(e.target.value);
                  setLedgerPage(1);
                }}
                className="px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 text-xs font-bold text-stone-700"
              >
                <option value="ALL">Tất cả trạng thái TT</option>
                <option value="PAID">Đã thanh toán (PAID)</option>
                <option value="PENDING">Chờ thu (PENDING)</option>
                <option value="FAILED">Lỗi (FAILED)</option>
              </select>
            </div>
          </div>

          {/* Ledger Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-stone-200 text-[11px] uppercase tracking-wider text-stone-400">
                  <th className="py-3 px-3">Mã đơn / Mã CK</th>
                  <th className="py-3 px-3">Khách hàng & Kênh</th>
                  <th className="py-3 px-3">PTTT</th>
                  <th className="py-3 px-3 text-right">Tổng thu</th>
                  <th className="py-3 px-3">Trạng thái TT</th>
                  <th className="py-3 px-3">SePay TX</th>
                  <th className="py-3 px-3 text-right">Đối soát</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {pagedLedgerOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-stone-400">
                      Không tìm thấy giao dịch phù hợp bộ lọc.
                    </td>
                  </tr>
                ) : (
                  pagedLedgerOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-[#FAF7F2]/60 transition">
                      <td className="py-3 px-3">
                        <div className="font-mono font-black text-stone-900">{order.orderNumber}</div>
                        {order.paymentCode && (
                          <div className="font-mono text-[10px] text-blue-700 font-bold">
                            CK: {order.paymentCode}
                          </div>
                        )}
                        <div className="text-[10px] text-stone-400">
                          {order.createdAt ? new Date(order.createdAt).toLocaleString('vi-VN') : ''}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-stone-800">{order.customerName}</div>
                        <div className="text-[10px] text-stone-500">
                          {getOrderTypeLabel(order.orderType)} • Đơn: {order.status}
                        </div>
                      </td>
                      <td className="py-3 px-3 font-semibold text-stone-700">
                        {getMethodLabel(order.paymentMethod)}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="font-black text-stone-900">
                          {formatCurrency(order.totalAmount)}
                        </div>
                        {order.discount > 0 && (
                          <div className="text-[10px] text-emerald-700">
                            Giảm {formatCurrency(order.discount)}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                            order.paymentStatus === 'PAID'
                              ? 'bg-emerald-100 text-emerald-800'
                              : order.paymentStatus === 'FAILED'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] text-stone-600">
                        {order.sepayTransactionId ? `#${order.sepayTransactionId}` : '—'}
                      </td>
                      <td className="py-3 px-3 text-right">
                        {order.status !== 'CANCELLED' && order.paymentStatus === 'PENDING' ? (
                          <button
                            type="button"
                            onClick={() =>
                              setReconcileTarget({ order, nextPaymentStatus: 'PAID' })
                            }
                            className="cursor-pointer inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Xác nhận thu</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-stone-400">
                            {order.paidAt
                              ? new Date(order.paidAt).toLocaleTimeString('vi-VN')
                              : 'Đã khóa'}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={ledgerPage}
            totalPages={Math.max(1, Math.ceil(ledgerOrders.length / ledgerPageSize))}
            totalItems={ledgerOrders.length}
            pageSize={ledgerPageSize}
            onPageChange={setLedgerPage}
            onPageSizeChange={(size) => {
              setLedgerPageSize(size);
              setLedgerPage(1);
            }}
            itemLabel="giao dịch"
          />
        </div>
      )}

      {/* TAB 3: SEPAY VIETQR RECONCILIATION */}
      {activeTab === 'sepay' && (
        <div className="space-y-6">
          {/* Bank Config Banner */}
          <div className="bg-stone-900 text-white rounded-[2rem] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-stone-800">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <div className="text-[11px] font-black uppercase tracking-wider text-emerald-400">
                  Cấu Hình Tài Khoản Nhận Tiền SePay
                </div>
                <h3 className="text-base font-black">
                  {sepayConfig?.bankCode || 'MBBank'} •{' '}
                  <span className="font-mono text-amber-300">
                    {sepayConfig?.accountNumber || 'Chưa cấu hình'}
                  </span>
                </h3>
                <p className="text-xs text-stone-400">
                  Chủ tài khoản: <strong className="text-stone-200">{sepayConfig?.accountName || '---'}</strong> • Tiền tố nhận diện: <span className="font-mono text-emerald-300">CF</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <div className="bg-stone-800 px-4 py-2.5 rounded-2xl border border-stone-700 text-center">
                <div className="text-[10px] text-stone-400">Khớp Webhook</div>
                <div className="font-black text-emerald-400 text-base">
                  {summary.sepayReconciledCount} GD
                </div>
              </div>
              <div className="bg-stone-800 px-4 py-2.5 rounded-2xl border border-stone-700 text-center">
                <div className="text-[10px] text-stone-400">Tổng Đã Khớp</div>
                <div className="font-black text-white text-base">
                  {formatCurrency(summary.sepayReconciledAmount)}
                </div>
              </div>
            </div>
          </div>

          {/* SePay QR Orders Table */}
          <div className="bg-white rounded-[2rem] border border-[#EFE9DE] p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-sm text-[#1F1D1A]">
                Danh Sách Giao Dịch Chuyển Khoản VietQR ({sepayOrders.length})
              </h3>
              <span className="inline-flex items-center gap-1 text-[11px] text-amber-700 bg-amber-50 px-3 py-1 rounded-full font-bold">
                <AlertCircle className="w-3.5 h-3.5" />
                Đơn có Mã GD SePay là đơn đã đối soát tự động qua Webhook
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-stone-200 text-[11px] uppercase tracking-wider text-stone-400">
                    <th className="py-3 px-3">Mã đơn</th>
                    <th className="py-3 px-3">Mã CK (VietQR)</th>
                    <th className="py-3 px-3">Mã GD SePay</th>
                    <th className="py-3 px-3 text-right">Số tiền</th>
                    <th className="py-3 px-3">Trạng thái</th>
                    <th className="py-3 px-3">Thời gian khớp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {sepayOrders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-stone-400">
                        Chưa có giao dịch VietQR nào trong kỳ báo cáo.
                      </td>
                    </tr>
                  ) : (
                    sepayOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-[#FAF7F2]/60">
                        <td className="py-3 px-3 font-mono font-bold text-stone-900">
                          {o.orderNumber}
                        </td>
                        <td className="py-3 px-3 font-mono font-bold text-blue-700">
                          {o.paymentCode || o.orderNumber.replace(/-/g, '')}
                        </td>
                        <td className="py-3 px-3 font-mono">
                          {o.sepayTransactionId ? (
                            <span className="bg-blue-50 text-blue-800 px-2 py-0.5 rounded-md font-bold">
                              #{o.sepayTransactionId}
                            </span>
                          ) : (
                            <span className="text-stone-400">Chưa có</span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right font-black text-stone-900">
                          {formatCurrency(o.totalAmount)}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                              o.paymentStatus === 'PAID'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {o.paymentStatus}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-stone-500">
                          {o.paidAt ? new Date(o.paidAt).toLocaleString('vi-VN') : 'Đang chờ'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Reconcile Confirmation Modal */}
      {reconcileTarget && (
        <ConfirmModal
          isOpen={!!reconcileTarget}
          onCancel={() => setReconcileTarget(null)}
          onConfirm={handleConfirmReconcile}
          title="Xác nhận đối soát thu tiền"
          message={`Xác nhận đã thu đủ ${formatCurrency(reconcileTarget.order.totalAmount)} cho đơn hàng ${reconcileTarget.order.orderNumber} (${getMethodLabel(reconcileTarget.order.paymentMethod)})?`}
          confirmText="Xác nhận đã thu"
          cancelText="Hủy bỏ"
          variant="primary"
        />
      )}
    </div>
  );
};
