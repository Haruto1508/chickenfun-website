import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowDownLeft, ArrowUpRight, Search } from 'lucide-react';
import { Expense, Order } from '../../types';
import { Pagination } from '../common/Pagination';

interface AccountantTradingTabProps {
  orders: Order[];
  expenses: Expense[];
  formatCurrency: (amount: number) => string;
}

interface TradingRow {
  id: string;
  flow: 'SALE' | 'PURCHASE' | 'OPERATING';
  refCode: string;
  date: string;
  sortTs: number;
  partner: string;
  detail: string;
  method: string;
  amount: number;
}

export const AccountantTradingTab: React.FC<AccountantTradingTabProps> = ({
  orders,
  expenses,
  formatCurrency
}) => {
  const { t } = useTranslation();

  const [flowFilter, setFlowFilter] = useState<'ALL' | 'SALE' | 'OUTFLOW'>('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const allEntries = useMemo<TradingRow[]>(() => {
    const saleRows: TradingRow[] = orders
      .filter((o) => o.status !== 'CANCELLED')
      .map((o) => {
        const ts = o.createdAt ? new Date(o.createdAt).getTime() : 0;
        const dateStr = o.createdAt
          ? new Date(o.createdAt).toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' })
          : '';
        return {
          id: `sale_${o.id}`,
          flow: 'SALE',
          refCode: o.orderNumber,
          date: dateStr,
          sortTs: Number.isNaN(ts) ? 0 : ts,
          partner: o.customerName,
          detail: `${t(`orderType.${o.orderType}`)} • ${t(`paymentStatus.${o.paymentStatus}`)}`,
          method: t(`paymentMethod.${o.paymentMethod}`),
          amount: Number(o.totalAmount || 0)
        };
      });

    const expenseRows: TradingRow[] = expenses.map((e) => {
      const ts = e.expenseDate ? new Date(e.expenseDate).getTime() : 0;
      const methodLabel =
        e.paymentMethod === 'BANK_TRANSFER'
          ? t('accountant.methodBankTransfer')
          : t(`paymentMethod.${e.paymentMethod}`);
      return {
        id: `exp_${e.id}`,
        flow: e.expenseType === 'PURCHASE' ? 'PURCHASE' : 'OPERATING',
        refCode: e.referenceCode || e.id,
        date: e.expenseDate,
        sortTs: Number.isNaN(ts) ? 0 : ts,
        partner: e.vendor || '—',
        detail: e.title,
        method: methodLabel,
        amount: Number(e.amount || 0)
      };
    });

    return [...saleRows, ...expenseRows].sort((a, b) => b.sortTs - a.sortTs);
  }, [orders, expenses, t]);

  const totalInflow = useMemo(
    () => allEntries.filter((r) => r.flow === 'SALE').reduce((s, r) => s + r.amount, 0),
    [allEntries]
  );

  const totalOutflow = useMemo(
    () => allEntries.filter((r) => r.flow !== 'SALE').reduce((s, r) => s + r.amount, 0),
    [allEntries]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allEntries.filter((r) => {
      if (flowFilter === 'SALE' && r.flow !== 'SALE') return false;
      if (flowFilter === 'OUTFLOW' && r.flow === 'SALE') return false;
      if (!q) return true;
      return (
        r.refCode.toLowerCase().includes(q) ||
        r.partner.toLowerCase().includes(q) ||
        r.detail.toLowerCase().includes(q)
      );
    });
  }, [allEntries, flowFilter, search]);

  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const netBalance = totalInflow - totalOutflow;

  return (
    <div className="space-y-6">
      {/* Cashflow Summary Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-emerald-800 uppercase">
              {t('accountant.tradingInflow')}
            </span>
            <div className="text-xl font-black text-emerald-700 mt-0.5">
              +{formatCurrency(totalInflow)}
            </div>
          </div>
          <ArrowDownLeft className="w-6 h-6 text-emerald-600" />
        </div>

        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-rose-800 uppercase">
              {t('accountant.tradingOutflow')}
            </span>
            <div className="text-xl font-black text-rose-700 mt-0.5">
              -{formatCurrency(totalOutflow)}
            </div>
          </div>
          <ArrowUpRight className="w-6 h-6 text-rose-600" />
        </div>

        <div className="bg-white border border-[#EFE9DE] rounded-2xl p-4 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-stone-500 uppercase">
              {t('accountant.tradingBalance')}
            </span>
            <div
              className={`text-xl font-black mt-0.5 ${
                netBalance >= 0 ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {formatCurrency(netBalance)}
            </div>
          </div>
        </div>
      </div>

      {/* Unified Purchase/Sales Table */}
      <div className="bg-white rounded-[2rem] border border-[#EFE9DE] p-6 shadow-2xs space-y-4">
        <div>
          <h3 className="font-black text-base text-[#1F1D1A]">{t('accountant.tradingTitle')}</h3>
          <p className="text-xs text-[#736B63]">{t('accountant.tradingSub')}</p>
        </div>

        <div className="flex flex-col md:flex-row gap-3 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={t('accountant.searchTradingPlaceholder')}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-200 bg-stone-50 text-xs focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { key: 'ALL', label: t('accountant.tradingFilterAll') },
                { key: 'SALE', label: t('accountant.tradingFilterSale') },
                { key: 'OUTFLOW', label: t('accountant.tradingFilterPurchase') }
              ] as const
            ).map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => {
                  setFlowFilter(f.key);
                  setPage(1);
                }}
                className={`cursor-pointer px-3 py-2 rounded-xl text-xs font-bold transition ${
                  flowFilter === f.key
                    ? 'bg-stone-900 text-white'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-stone-200 text-[11px] uppercase tracking-wider text-stone-400">
                <th className="py-3 px-3">{t('accountant.colFlowType')}</th>
                <th className="py-3 px-3">{t('accountant.colRefCode')}</th>
                <th className="py-3 px-3">{t('accountant.colDate')}</th>
                <th className="py-3 px-3">{t('accountant.colPartner')}</th>
                <th className="py-3 px-3">{t('accountant.colDetail')}</th>
                <th className="py-3 px-3">{t('accountant.colMethod')}</th>
                <th className="py-3 px-3 text-right">{t('accountant.colMoney')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-stone-400">
                    {t('accountant.noTrading')}
                  </td>
                </tr>
              ) : (
                paged.map((row) => (
                  <tr key={row.id} className="hover:bg-[#FAF7F2]/60 transition">
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-black ${
                          row.flow === 'SALE'
                            ? 'bg-emerald-100 text-emerald-800'
                            : row.flow === 'PURCHASE'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {row.flow === 'SALE'
                          ? t('accountant.badgeSale')
                          : row.flow === 'PURCHASE'
                          ? t('accountant.badgePurchase')
                          : t('accountant.badgeOperating')}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-stone-900">{row.refCode}</td>
                    <td className="py-3 px-3 font-mono text-stone-600">{row.date}</td>
                    <td className="py-3 px-3 font-semibold text-stone-800">{row.partner}</td>
                    <td className="py-3 px-3 text-stone-600">{row.detail}</td>
                    <td className="py-3 px-3 text-stone-700">{row.method}</td>
                    <td
                      className={`py-3 px-3 text-right font-black ${
                        row.flow === 'SALE' ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {row.flow === 'SALE' ? '+' : '-'}
                      {formatCurrency(row.amount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={page}
          totalPages={Math.max(1, Math.ceil(filtered.length / pageSize))}
          totalItems={filtered.length}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={(s) => {
            setPageSize(s);
            setPage(1);
          }}
          itemLabel={t('pagination.transactions')}
        />
      </div>
    </div>
  );
};
