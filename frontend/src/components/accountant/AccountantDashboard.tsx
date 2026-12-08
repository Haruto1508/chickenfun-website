import React, { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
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
  ShieldCheck,
  Wallet,
  ArrowLeftRight,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  CreateExpenseRequest,
  Expense,
  FinanceSummary,
  Order,
  PaymentStatus,
  SepayConfig
} from '../../types';
import {
  computeFinanceSummaryFromOrders,
  exportFinanceLedgerCsv,
  financeService
} from '../../services/financeService';
import { orderService } from '../../services/orderService';
import { Pagination } from '../common/Pagination';
import { ConfirmModal } from '../common/ConfirmModal';
import { DailyRevenueExpenseChart, PaymentDonutChart } from './AccountantCharts';
import { AccountantExpensesTab } from './AccountantExpensesTab';
import { AccountantTradingTab } from './AccountantTradingTab';
import { AccountantSidebar, AccountantTab } from './AccountantSidebar';

type DatePreset = 'all' | 'today' | '7d' | '30d' | 'custom';

interface AccountantDashboardProps {
  isMobileSidebarOpen?: boolean;
  onCloseMobileSidebar?: () => void;
}

const toYmd = (date: Date): string =>
  date.toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' });

export const AccountantDashboard: React.FC<AccountantDashboardProps> = ({
  isMobileSidebarOpen = false,
  onCloseMobileSidebar = () => {}
}) => {
  const { t } = useTranslation();
  const {
    orders,
    isMock,
    setRole,
    refreshOrders,
    reconcileOrderPayment,
    formatCurrency,
    getLocalizedText,
    showNotification
  } = useStore();

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<AccountantTab>('overview');
  const [datePreset, setDatePreset] = useState<DatePreset>('all');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [summary, setSummary] = useState<FinanceSummary>(() =>
    computeFinanceSummaryFromOrders(orders)
  );
  const [sepayConfig, setSepayConfig] = useState<SepayConfig | null>(null);

  // Orders & Pricing ledger filters & expansion
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [methodFilter, setMethodFilter] = useState<string>('ALL');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<string>('ALL');
  const [ledgerPage, setLedgerPage] = useState<number>(1);
  const [ledgerPageSize, setLedgerPageSize] = useState<number>(10);
  const [expandedOrderIds, setExpandedOrderIds] = useState<Record<string, boolean>>({});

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

  useEffect(() => {
    let cancelled = false;
    const fromArg = fromDate || undefined;
    const toArg = toDate || undefined;

    Promise.all([
      financeService.getExpenses(fromArg, toArg),
      financeService.getSummary(orders, fromArg, toArg)
    ]).then(([expList, sumData]) => {
      if (cancelled) return;
      setExpenses(expList);
      setSummary(sumData);
    });

    return () => {
      cancelled = true;
    };
  }, [orders, fromDate, toDate, isMock]);

  useEffect(() => {
    orderService.getSepayConfig().then(setSepayConfig);
  }, [isMock]);

  const reloadAllFinance = async () => {
    const fromArg = fromDate || undefined;
    const toArg = toDate || undefined;
    const [expList, sumData] = await Promise.all([
      financeService.getExpenses(fromArg, toArg),
      financeService.getSummary(orders, fromArg, toArg)
    ]);
    setExpenses(expList);
    setSummary(sumData);
  };

  const handleRefreshAll = async () => {
    setIsRefreshing(true);
    try {
      await refreshOrders();
      await reloadAllFinance();
      showNotification(t('accountant.msgSynced'), 'info');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleCreateExpense = async (payload: CreateExpenseRequest) => {
    await financeService.createExpense(payload);
    await reloadAllFinance();
    showNotification(t('accountant.msgExpenseAdded'), 'success');
  };

  const handleDeleteExpense = async (id: string) => {
    await financeService.deleteExpense(id);
    await reloadAllFinance();
    showNotification(t('accountant.msgExpenseDeleted'), 'info');
  };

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
      await reloadAllFinance();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t('accountant.msgReconcileError');
      showNotification(msg, 'error');
    } finally {
      setReconcileTarget(null);
    }
  };

  const handleExportCsv = () => {
    const suffix = fromDate || toDate ? `${fromDate || 'start'}_to_${toDate || 'now'}` : 'all';
    exportFinanceLedgerCsv(
      ledgerOrders,
      {
        index: t('accountant.csvHeaders.index'),
        orderNumber: t('accountant.csvHeaders.orderNumber'),
        paymentCode: t('accountant.csvHeaders.paymentCode'),
        sepayTxId: t('accountant.csvHeaders.sepayTxId'),
        createdAt: t('accountant.csvHeaders.createdAt'),
        paidAt: t('accountant.csvHeaders.paidAt'),
        channel: t('accountant.csvHeaders.channel'),
        customer: t('accountant.csvHeaders.customer'),
        phone: t('accountant.csvHeaders.phone'),
        method: t('accountant.csvHeaders.method'),
        subtotal: t('accountant.csvHeaders.subtotal'),
        tax: t('accountant.csvHeaders.tax'),
        shipping: t('accountant.csvHeaders.shipping'),
        voucherDiscount: t('accountant.csvHeaders.voucherDiscount'),
        pointsDiscount: t('accountant.csvHeaders.pointsDiscount'),
        total: t('accountant.csvHeaders.total'),
        orderStatus: t('accountant.csvHeaders.orderStatus'),
        paymentStatus: t('accountant.csvHeaders.paymentStatus')
      },
      `chickenfun-so-cai-${suffix}.csv`
    );
    showNotification(t('accountant.msgCsvExported', { count: ledgerOrders.length }), 'success');
  };

  const toggleOrderExpand = (orderId: string) => {
    setExpandedOrderIds((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  return (
    <div className="flex w-full min-h-full">
      <AccountantSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        counts={{
          expenses: expenses.length,
          trading: dateFilteredOrders.length + expenses.length,
          orders: ledgerOrders.length,
          sepay: sepayOrders.length
        }}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={onCloseMobileSidebar}
        onRefresh={handleRefreshAll}
        isRefreshing={isRefreshing}
        onExportCsv={handleExportCsv}
        onSwitchRole={(nextRole) => {
          onCloseMobileSidebar();
          setRole(nextRole);
        }}
      />

      <div className="flex-1 min-w-0 py-7 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      {/* Top Heading + Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#1F1D1A] tracking-tight">
            {t('accountant.pageTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-[#736B63] mt-1">
            {t('accountant.pageSubtitle')}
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
            <span>{t('accountant.refreshBtn')}</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="cursor-pointer inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-xs transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t('accountant.exportCsvBtn', { count: ledgerOrders.length })}</span>
          </button>
        </div>
      </div>

      {/* Date Filter Bar */}
      <div className="bg-white rounded-2xl border border-[#EFE9DE] p-4 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-stone-500 mr-1">
            <Calendar className="w-3.5 h-3.5 text-emerald-600" />
            {t('accountant.periodLabel')}
          </span>
          {(
            [
              { key: 'all', label: t('accountant.presetAll') },
              { key: 'today', label: t('accountant.presetToday') },
              { key: '7d', label: t('accountant.preset7d') },
              { key: '30d', label: t('accountant.preset30d') }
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
          <label className="text-stone-500 font-semibold">{t('accountant.fromLabel')}</label>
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
          <label className="text-stone-500 font-semibold">{t('accountant.toLabel')}</label>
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
              {t('accountant.kpiRevenueTitle')}
            </span>
            <h3 className="text-2xl font-black text-emerald-700 mt-1 tracking-tight">
              {formatCurrency(summary.netPaidRevenue)}
            </h3>
            <p className="text-[11px] text-stone-500 mt-1">
              {t('accountant.kpiRevenueSub', {
                count: summary.paidOrders,
                avg: formatCurrency(summary.averageOrderValue)
              })}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-[1.75rem] p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-[#EFE9DE] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-[#A39B91] uppercase tracking-wider">
              {t('accountant.kpiPendingTitle')}
            </span>
            <h3 className="text-2xl font-black text-amber-700 mt-1 tracking-tight">
              {formatCurrency(summary.pendingReceivable)}
            </h3>
            <p className="text-[11px] text-stone-500 mt-1">
              {t('accountant.kpiPendingSub', { count: summary.pendingOrders })}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-[1.75rem] p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-[#EFE9DE] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-[#A39B91] uppercase tracking-wider">
              {t('accountant.kpiExpenseTitle')}
            </span>
            <h3 className="text-2xl font-black text-rose-700 mt-1 tracking-tight">
              {formatCurrency(summary.totalExpenses || 0)}
            </h3>
            <p className="text-[11px] text-stone-500 mt-1">
              {t('accountant.kpiExpenseSub', {
                purchase: formatCurrency(summary.totalPurchaseCost || 0),
                operating: formatCurrency(summary.totalOperatingCost || 0)
              })}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <Wallet className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-[1.75rem] p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-[#EFE9DE] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-[#A39B91] uppercase tracking-wider">
              {t('accountant.kpiProfitTitle')}
            </span>
            <h3
              className={`text-2xl font-black mt-1 tracking-tight ${
                (summary.netProfit ?? 0) >= 0 ? 'text-blue-700' : 'text-[#D9383A]'
              }`}
            >
              {formatCurrency(summary.netProfit ?? summary.netPaidRevenue - (summary.totalExpenses || 0))}
            </h3>
            <p className="text-[11px] text-stone-500 mt-1">
              {t('accountant.kpiProfitSub', {
                count: summary.sepayReconciledCount,
                amount: formatCurrency(summary.sepayReconciledAmount)
              })}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Receipt className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Mobile Quick Tabs (<lg) - Desktop uses left Sidebar */}
      <div className="flex lg:hidden overflow-x-auto gap-2 border-b border-[#EFE9DE] pb-3">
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
          <span>{t('accountant.tabOverview')}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('expenses')}
          className={`cursor-pointer px-4 py-2 rounded-xl text-xs font-black transition flex items-center gap-2 ${
            activeTab === 'expenses'
              ? 'bg-[#18181B] text-white shadow-xs'
              : 'bg-white text-stone-600 border border-[#EFE9DE] hover:bg-stone-50'
          }`}
        >
          <Wallet className="w-3.5 h-3.5" />
          <span>{t('accountant.tabExpenses', { count: expenses.length })}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('trading')}
          className={`cursor-pointer px-4 py-2 rounded-xl text-xs font-black transition flex items-center gap-2 ${
            activeTab === 'trading'
              ? 'bg-[#18181B] text-white shadow-xs'
              : 'bg-white text-stone-600 border border-[#EFE9DE] hover:bg-stone-50'
          }`}
        >
          <ArrowLeftRight className="w-3.5 h-3.5" />
          <span>{t('accountant.tabTrading', { count: dateFilteredOrders.length + expenses.length })}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`cursor-pointer px-4 py-2 rounded-xl text-xs font-black transition flex items-center gap-2 ${
            activeTab === 'orders'
              ? 'bg-[#18181B] text-white shadow-xs'
              : 'bg-white text-stone-600 border border-[#EFE9DE] hover:bg-stone-50'
          }`}
        >
          <FileSpreadsheet className="w-3.5 h-3.5" />
          <span>{t('accountant.tabOrders', { count: ledgerOrders.length })}</span>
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
          <span>{t('accountant.tabSepay', { count: sepayOrders.length })}</span>
        </button>
      </div>

      {/* TAB 1: OVERVIEW & CHARTS */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7">
              <DailyRevenueExpenseChart data={summary.dailyRevenue} formatCurrency={formatCurrency} />
            </div>
            <div className="lg:col-span-5">
              <PaymentDonutChart
                methods={summary.paymentMethodBreakdown}
                paidRevenue={summary.netPaidRevenue}
                totalExpenses={summary.totalExpenses || 0}
                formatCurrency={formatCurrency}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Payment Method Breakdown Bars */}
            <div className="lg:col-span-7 bg-white rounded-[2rem] border border-[#EFE9DE] p-6 shadow-2xs space-y-4">
              <h3 className="font-black text-sm text-[#1F1D1A] uppercase tracking-wider">
                {t('accountant.methodBreakdownTitle')}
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
                          <span>{t(`paymentMethod.${m.paymentMethod}`)}</span>
                          <span className="text-[11px] font-normal text-stone-400">
                            ({t('accountant.ordersCount', { count: m.orderCount })} • {pct}%)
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
                        <span>
                          {t('accountant.paidLabel')}{' '}
                          <strong className="text-emerald-700">{formatCurrency(m.paidAmount)}</strong>
                        </span>
                        <span>
                          {t('accountant.pendingLabel')}{' '}
                          <strong className="text-amber-700">{formatCurrency(m.pendingAmount)}</strong>
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* P&L Accounting Statement */}
            <div className="lg:col-span-5 bg-white rounded-[2rem] border border-[#EFE9DE] p-6 shadow-2xs space-y-4">
              <h3 className="font-black text-sm text-[#1F1D1A] uppercase tracking-wider">
                {t('accountant.pnlTitle')}
              </h3>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1.5 border-b border-stone-100">
                  <span className="text-stone-600">{t('accountant.pnlGrossSubtotal')}</span>
                  <strong className="text-stone-900">{formatCurrency(summary.grossSubtotal)}</strong>
                </div>
                <div className="flex justify-between py-1.5 border-b border-stone-100">
                  <span className="text-stone-600">{t('accountant.pnlVat')}</span>
                  <strong className="text-stone-900">+{formatCurrency(summary.totalTax)}</strong>
                </div>
                <div className="flex justify-between py-1.5 border-b border-stone-100">
                  <span className="text-stone-600">{t('accountant.pnlDeliveryFee')}</span>
                  <strong className="text-stone-900">+{formatCurrency(summary.totalDeliveryFee)}</strong>
                </div>
                <div className="flex justify-between py-1.5 border-b border-stone-100 text-[#D9383A]">
                  <span>{t('accountant.pnlVoucherDiscount')}</span>
                  <strong>-{formatCurrency(summary.totalVoucherDiscount)}</strong>
                </div>
                <div className="flex justify-between py-1.5 border-b border-stone-100 text-amber-700">
                  <span>{t('accountant.pnlPointsDiscount')}</span>
                  <strong>-{formatCurrency(summary.totalPointsDiscount)}</strong>
                </div>
                <div className="flex justify-between py-1.5 border-b border-stone-100 text-rose-700">
                  <span>{t('accountant.pnlTotalExpenses')}</span>
                  <strong>-{formatCurrency(summary.totalExpenses || 0)}</strong>
                </div>
                <div className="flex justify-between py-1.5 border-b border-stone-100 text-stone-500">
                  <span>{t('accountant.pnlCancelled', { count: summary.cancelledOrders })}</span>
                  <span>{formatCurrency(summary.cancelledOrFailedAmount)}</span>
                </div>
                <div className="flex justify-between pt-2 text-sm font-black text-emerald-700">
                  <span>{t('accountant.pnlNetProfit')}</span>
                  <span>
                    {formatCurrency(
                      summary.netProfit ?? summary.netPaidRevenue - (summary.totalExpenses || 0)
                    )}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-stone-100 space-y-2">
                <div className="text-[11px] font-bold text-stone-500 uppercase">
                  {t('accountant.channelTitle')}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {summary.orderTypeBreakdown.map((ch) => (
                    <div
                      key={ch.orderType}
                      className="bg-[#FAF7F2] rounded-xl p-2.5 border border-[#EFE9DE] text-center"
                    >
                      <div className="text-[10px] font-bold text-stone-500">
                        {t(`orderType.${ch.orderType}`)}
                      </div>
                      <div className="text-xs font-black text-stone-900 mt-0.5">
                        {formatCurrency(ch.totalAmount)}
                      </div>
                      <div className="text-[10px] text-stone-400">
                        {t('accountant.ordersCount', { count: ch.orderCount })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: EXPENSE MANAGEMENT */}
      {activeTab === 'expenses' && (
        <AccountantExpensesTab
          expenses={expenses}
          onCreateExpense={handleCreateExpense}
          onDeleteExpense={handleDeleteExpense}
          formatCurrency={formatCurrency}
          showNotification={showNotification}
        />
      )}

      {/* TAB 3: PURCHASE & SALES CASHFLOW */}
      {activeTab === 'trading' && (
        <AccountantTradingTab
          orders={dateFilteredOrders}
          expenses={expenses}
          formatCurrency={formatCurrency}
        />
      )}

      {/* TAB 4: ORDERS & ITEMIZED PRICING LEDGER */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-[2rem] border border-[#EFE9DE] p-6 shadow-2xs space-y-4">
          <div>
            <h3 className="font-black text-base text-[#1F1D1A]">{t('accountant.ordersTitle')}</h3>
            <p className="text-xs text-[#736B63]">{t('accountant.ordersSub')}</p>
          </div>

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
                placeholder={t('accountant.searchLedgerPlaceholder')}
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
                <option value="ALL">{t('accountant.allMethods')}</option>
                <option value="CASH">{t('paymentMethod.CASH')}</option>
                <option value="QR_TRANSFER">{t('paymentMethod.QR_TRANSFER')}</option>
                <option value="CARD">{t('paymentMethod.CARD')}</option>
              </select>

              <select
                value={paymentStatusFilter}
                onChange={(e) => {
                  setPaymentStatusFilter(e.target.value);
                  setLedgerPage(1);
                }}
                className="px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 text-xs font-bold text-stone-700"
              >
                <option value="ALL">{t('accountant.allPaymentStatuses')}</option>
                <option value="PAID">{t('paymentStatus.PAID')}</option>
                <option value="PENDING">{t('paymentStatus.PENDING')}</option>
                <option value="FAILED">{t('paymentStatus.FAILED')}</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-stone-200 text-[11px] uppercase tracking-wider text-stone-400">
                  <th className="py-3 px-3">{t('accountant.colOrderCode')}</th>
                  <th className="py-3 px-3">{t('accountant.colCustomerChannel')}</th>
                  <th className="py-3 px-3">{t('accountant.colPriceBreakdown')}</th>
                  <th className="py-3 px-3 text-right">{t('accountant.colTotalDue')}</th>
                  <th className="py-3 px-3">{t('accountant.colPaymentStatus')}</th>
                  <th className="py-3 px-3">{t('accountant.colSepayTx')}</th>
                  <th className="py-3 px-3 text-right">{t('accountant.colReconcile')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {pagedLedgerOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-stone-400">
                      {t('accountant.noOrders')}
                    </td>
                  </tr>
                ) : (
                  pagedLedgerOrders.map((order) => {
                    const isExpanded = !!expandedOrderIds[order.id];
                    return (
                      <React.Fragment key={order.id}>
                        <tr className="hover:bg-[#FAF7F2]/60 transition">
                          <td className="py-3 px-3">
                            <div className="font-mono font-black text-stone-900">
                              {order.orderNumber}
                            </div>
                            {order.paymentCode && (
                              <div className="font-mono text-[10px] text-blue-700 font-bold">
                                {order.paymentCode}
                              </div>
                            )}
                            <div className="text-[10px] text-stone-400">
                              {order.createdAt ? new Date(order.createdAt).toLocaleString() : ''}
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <div className="font-bold text-stone-800">{order.customerName}</div>
                            <div className="text-[10px] text-stone-500">
                              {t(`orderType.${order.orderType}`)} • {t(`status.${order.status}`)} •{' '}
                              {t(`paymentMethod.${order.paymentMethod}`)}
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleOrderExpand(order.id)}
                              className="cursor-pointer mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 hover:underline"
                            >
                              {isExpanded ? (
                                <>
                                  <ChevronUp className="w-3 h-3" />
                                  <span>{t('accountant.hideItemsBtn')}</span>
                                </>
                              ) : (
                                <>
                                  <ChevronDown className="w-3 h-3" />
                                  <span>
                                    {t('accountant.viewItemsBtn', {
                                      count: order.items?.length || 0
                                    })}
                                  </span>
                                </>
                              )}
                            </button>
                          </td>
                          <td className="py-3 px-3 text-[11px] text-stone-600 space-y-0.5">
                            <div>
                              {t('accountant.subtotalShort')}{' '}
                              <strong className="text-stone-900">
                                {formatCurrency(order.subtotal || 0)}
                              </strong>
                            </div>
                            <div>
                              {t('accountant.vatShort')} {formatCurrency(order.tax || 0)} •{' '}
                              {t('accountant.shipShort')} {formatCurrency(order.deliveryFee || 0)}
                            </div>
                            {order.discount > 0 && (
                              <div className="text-emerald-700 font-semibold">
                                {t('accountant.discountShort')} -{formatCurrency(order.discount)}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3 text-right">
                            <div className="font-black text-sm text-[#D9383A]">
                              {formatCurrency(order.totalAmount)}
                            </div>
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
                              {t(`paymentStatus.${order.paymentStatus}`)}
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
                                <span>{t('accountant.reconcileConfirmBtn')}</span>
                              </button>
                            ) : (
                              <span className="text-[11px] text-stone-400">
                                {order.paidAt
                                  ? new Date(order.paidAt).toLocaleTimeString()
                                  : t('accountant.lockedLabel')}
                              </span>
                            )}
                          </td>
                        </tr>

                        {/* Expandable Itemized Menu & Price Details */}
                        {isExpanded && (
                          <tr className="bg-[#FAF7F2]">
                            <td colSpan={7} className="px-6 py-3">
                              <div className="rounded-xl border border-[#EFE9DE] bg-white p-3 space-y-1.5">
                                {order.items.map((item, idx) => (
                                  <div
                                    key={item.id || idx}
                                    className="flex items-center justify-between text-[11px] py-1 border-b border-stone-100 last:border-b-0"
                                  >
                                    <div>
                                      <span className="font-bold text-stone-800">
                                        {getLocalizedText(item.productName)}
                                      </span>
                                      {item.customizationNote && (
                                        <span className="text-stone-400 ml-2">
                                          ({item.customizationNote})
                                        </span>
                                      )}
                                    </div>
                                    <div className="font-mono text-stone-700 flex items-center gap-3">
                                      <span>
                                        {t('accountant.itemUnitPrice')}:{' '}
                                        {formatCurrency(item.unitPrice)}
                                      </span>
                                      <span>
                                        {t('accountant.itemQty')}: {item.quantity}
                                      </span>
                                      <strong className="text-stone-900">
                                        {t('accountant.itemTotal')}: {formatCurrency(item.totalPrice)}
                                      </strong>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })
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
            itemLabel={t('pagination.orders')}
          />
        </div>
      )}

      {/* TAB 5: SEPAY VIETQR RECONCILIATION */}
      {activeTab === 'sepay' && (
        <div className="space-y-6">
          <div className="bg-stone-900 text-white rounded-[2rem] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-stone-800">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <div className="text-[11px] font-black uppercase tracking-wider text-emerald-400">
                  {t('accountant.sepayBannerTag')}
                </div>
                <h3 className="text-base font-black">
                  {sepayConfig?.bankCode || 'MBBank'} •{' '}
                  <span className="font-mono text-amber-300">
                    {sepayConfig?.accountNumber || t('accountant.sepayNotConfigured')}
                  </span>
                </h3>
                <p className="text-xs text-stone-400">
                  {t('accountant.sepayHolderPrefix')}{' '}
                  <strong className="text-stone-200">{sepayConfig?.accountName || '---'}</strong> •{' '}
                  {t('accountant.sepayPrefixHint')}{' '}
                  <span className="font-mono text-emerald-300">CF</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <div className="bg-stone-800 px-4 py-2.5 rounded-2xl border border-stone-700 text-center">
                <div className="text-[10px] text-stone-400">{t('accountant.sepayMatchedCount')}</div>
                <div className="font-black text-emerald-400 text-base">
                  {summary.sepayReconciledCount}
                </div>
              </div>
              <div className="bg-stone-800 px-4 py-2.5 rounded-2xl border border-stone-700 text-center">
                <div className="text-[10px] text-stone-400">{t('accountant.sepayMatchedTotal')}</div>
                <div className="font-black text-white text-base">
                  {formatCurrency(summary.sepayReconciledAmount)}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[2rem] border border-[#EFE9DE] p-6 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-black text-sm text-[#1F1D1A]">
                {t('accountant.sepayTableTitle', { count: sepayOrders.length })}
              </h3>
              <span className="inline-flex items-center gap-1 text-[11px] text-amber-700 bg-amber-50 px-3 py-1 rounded-full font-bold">
                <AlertCircle className="w-3.5 h-3.5" />
                {t('accountant.sepayTableHint')}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-stone-200 text-[11px] uppercase tracking-wider text-stone-400">
                    <th className="py-3 px-3">{t('accountant.csvHeaders.orderNumber')}</th>
                    <th className="py-3 px-3">{t('accountant.sepayCodeCol')}</th>
                    <th className="py-3 px-3">{t('accountant.colSepayTx')}</th>
                    <th className="py-3 px-3 text-right">{t('accountant.colAmount')}</th>
                    <th className="py-3 px-3">{t('accountant.colPaymentStatus')}</th>
                    <th className="py-3 px-3">{t('accountant.sepayMatchedTime')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {sepayOrders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-stone-400">
                        {t('accountant.noSepayOrders')}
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
                            <span className="text-stone-400">{t('accountant.sepayNoneTx')}</span>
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
                            {t(`paymentStatus.${o.paymentStatus}`)}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-stone-500">
                          {o.paidAt ? new Date(o.paidAt).toLocaleString() : t('accountant.sepayWaiting')}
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
          title={t('accountant.reconcileModalTitle')}
          message={t('accountant.reconcileModalMsg', {
            amount: formatCurrency(reconcileTarget.order.totalAmount),
            orderNumber: reconcileTarget.order.orderNumber,
            method: t(`paymentMethod.${reconcileTarget.order.paymentMethod}`)
          })}
          confirmText={t('accountant.reconcileModalConfirm')}
          cancelText={t('admin.cancel')}
          variant="primary"
        />
      )}
      </div>
    </div>
  );
};
