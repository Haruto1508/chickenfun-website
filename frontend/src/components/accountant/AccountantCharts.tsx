import React from 'react';
import { useTranslation } from 'react-i18next';
import { DailyRevenuePoint, PaymentMethodStat } from '../../types';

interface DailyChartProps {
  data: DailyRevenuePoint[];
  formatCurrency: (amount: number) => string;
}

const formatShortDate = (ymd: string): string => {
  const parts = ymd.split('-');
  if (parts.length !== 3) return ymd;
  return `${parts[2]}/${parts[1]}`;
};

export const DailyRevenueExpenseChart: React.FC<DailyChartProps> = ({ data, formatCurrency }) => {
  const { t } = useTranslation();

  const maxDailyValue = data.reduce(
    (max, d) => Math.max(max, d.paidRevenue + d.pendingRevenue, d.expenseTotal || 0),
    0
  ) || 1;

  return (
    <div className="bg-white rounded-[2rem] border border-[#EFE9DE] p-6 shadow-2xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="font-black text-base text-[#1F1D1A]">{t('accountant.chartDailyTitle')}</h2>
          <p className="text-xs text-[#736B63]">{t('accountant.chartDailySub')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-[11px] font-bold">
          <span className="inline-flex items-center gap-1.5 text-emerald-700">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" />
            {t('accountant.legendPaid')}
          </span>
          <span className="inline-flex items-center gap-1.5 text-amber-700">
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-400" />
            {t('accountant.legendPending')}
          </span>
          <span className="inline-flex items-center gap-1.5 text-rose-700">
            <span className="w-2.5 h-2.5 rounded-xs bg-rose-500" />
            {t('accountant.legendExpense')}
          </span>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="py-12 text-center text-xs text-stone-400">{t('accountant.noChartData')}</div>
      ) : (
        <div className="pt-4 overflow-x-auto">
          <div className="min-w-[480px] flex items-end gap-4 h-60 px-2 border-b border-stone-200 pb-2">
            {data.map((day) => {
              const revTotal = day.paidRevenue + day.pendingRevenue;
              const paidPct = Math.round((day.paidRevenue / maxDailyValue) * 100);
              const pendingPct = Math.round((day.pendingRevenue / maxDailyValue) * 100);
              const expPct = Math.round(((day.expenseTotal || 0) / maxDailyValue) * 100);

              return (
                <div
                  key={day.date}
                  className="flex-1 min-w-[56px] flex flex-col items-center h-full justify-end group relative"
                >
                  {/* Hover Tooltip */}
                  <div className="hidden group-hover:block absolute -top-2 z-20 bg-stone-900 text-white text-[10px] rounded-xl px-2.5 py-2 shadow-lg whitespace-nowrap pointer-events-none">
                    <div className="font-bold">
                      {day.date} ({t('accountant.ordersCount', { count: day.orderCount })})
                    </div>
                    <div className="text-emerald-300">
                      {t('accountant.legendPaid')}: {formatCurrency(day.paidRevenue)}
                    </div>
                    <div className="text-amber-300">
                      {t('accountant.legendPending')}: {formatCurrency(day.pendingRevenue)}
                    </div>
                    <div className="text-rose-300">
                      {t('accountant.legendExpense')}: {formatCurrency(day.expenseTotal || 0)}
                    </div>
                  </div>

                  <div className="text-[10px] font-bold text-stone-600 mb-1 truncate max-w-full">
                    {revTotal >= 1000 ? `${Math.round(revTotal / 1000)}k` : revTotal}
                  </div>

                  <div className="w-full max-w-[52px] h-40 flex items-end justify-center gap-1">
                    {/* Revenue Bar (Paid + Pending) */}
                    <div className="w-1/2 h-full flex flex-col justify-end rounded-t-lg overflow-hidden bg-stone-100">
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

                    {/* Expense Bar */}
                    <div className="w-1/2 h-full flex flex-col justify-end rounded-t-lg overflow-hidden bg-stone-100">
                      {expPct > 0 && (
                        <div
                          style={{ height: `${expPct}%` }}
                          className="w-full bg-rose-500 transition-all duration-300"
                        />
                      )}
                    </div>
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
  );
};

interface DonutChartProps {
  methods: PaymentMethodStat[];
  paidRevenue: number;
  totalExpenses: number;
  formatCurrency: (amount: number) => string;
}

export const PaymentDonutChart: React.FC<DonutChartProps> = ({
  methods,
  paidRevenue,
  totalExpenses,
  formatCurrency
}) => {
  const { t } = useTranslation();

  const totalMethodAmt = methods.reduce((s, m) => s + m.totalAmount, 0);
  const colorMap: Record<string, string> = {
    CASH: '#F59E0B',
    QR_TRANSFER: '#3B82F6',
    CARD: '#8B5CF6'
  };

  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  const segments = methods.reduce<
    Array<{ paymentMethod: string; totalAmount: number; slice: number; dashOffset: number }>
  >((acc, m) => {
    if (totalMethodAmt <= 0 || m.totalAmount <= 0) return acc;
    const prevOffset = acc.reduce((sum, item) => sum + item.slice, 0);
    const slice = (m.totalAmount / totalMethodAmt) * circumference;
    acc.push({
      paymentMethod: m.paymentMethod,
      totalAmount: m.totalAmount,
      slice,
      dashOffset: -prevOffset
    });
    return acc;
  }, []);

  const revExpTotal = paidRevenue + totalExpenses;
  const revPct = revExpTotal > 0 ? Math.round((paidRevenue / revExpTotal) * 100) : 50;
  const expPct = revExpTotal > 0 ? 100 - revPct : 50;

  return (
    <div className="bg-white rounded-[2rem] border border-[#EFE9DE] p-6 shadow-2xs space-y-5">
      <div>
        <h3 className="font-black text-sm text-[#1F1D1A] uppercase tracking-wider">
          {t('accountant.donutTitle')}
        </h3>
        <p className="text-xs text-[#736B63] mt-0.5">{t('accountant.donutSub')}</p>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-6">
        <div className="relative w-36 h-36 shrink-0">
          <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="transparent"
              stroke="#F5F5F4"
              strokeWidth="18"
            />
            {segments.map((seg) => (
              <circle
                key={seg.paymentMethod}
                cx="70"
                cy="70"
                r={radius}
                fill="transparent"
                stroke={colorMap[seg.paymentMethod] || '#10B981'}
                strokeWidth="18"
                strokeDasharray={`${seg.slice} ${circumference}`}
                strokeDashoffset={seg.dashOffset}
              />
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
            <span className="text-[10px] font-bold text-stone-400 uppercase">
              {t('accountant.legendPaid')}
            </span>
            <span className="text-xs font-black text-stone-900 truncate max-w-[96px]">
              {formatCurrency(totalMethodAmt)}
            </span>
          </div>
        </div>

        <div className="flex-1 w-full space-y-2.5 text-xs">
          {methods.map((m) => {
            const pct = totalMethodAmt > 0 ? Math.round((m.totalAmount / totalMethodAmt) * 100) : 0;
            return (
              <div key={m.paymentMethod} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: colorMap[m.paymentMethod] || '#10B981' }}
                  />
                  <span className="font-bold text-stone-700">
                    {t(`paymentMethod.${m.paymentMethod}`)}
                  </span>
                </div>
                <span className="font-mono font-black text-stone-900">
                  {pct}% ({formatCurrency(m.totalAmount)})
                </span>
              </div>
            );
          })}

          {/* Revenue vs Expense ratio */}
          <div className="pt-3 border-t border-stone-100 space-y-1.5">
            <div className="flex justify-between text-[11px] font-bold">
              <span className="text-emerald-700">
                {t('accountant.legendPaid')}: {revPct}%
              </span>
              <span className="text-rose-700">
                {t('accountant.legendExpense')}: {expPct}%
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full overflow-hidden flex bg-stone-100">
              <div style={{ width: `${revPct}%` }} className="bg-emerald-500 h-full" />
              <div style={{ width: `${expPct}%` }} className="bg-rose-500 h-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
