import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Search, Trash2, X, Wallet } from 'lucide-react';
import { CreateExpenseRequest, Expense } from '../../types';
import { CurrencyInput } from '../common/CurrencyInput';
import { ConfirmModal } from '../common/ConfirmModal';
import { Pagination } from '../common/Pagination';

interface AccountantExpensesTabProps {
  expenses: Expense[];
  onCreateExpense: (payload: CreateExpenseRequest) => Promise<void>;
  onDeleteExpense: (id: string) => Promise<void>;
  formatCurrency: (amount: number) => string;
  showNotification: (msg: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
}

const EXPENSE_CATEGORIES = [
  'INGREDIENTS',
  'PACKAGING',
  'UTILITIES',
  'STAFF',
  'RENT',
  'MARKETING',
  'OTHER'
] as const;

export const AccountantExpensesTab: React.FC<AccountantExpensesTabProps> = ({
  expenses,
  onCreateExpense,
  onDeleteExpense,
  formatCurrency,
  showNotification
}) => {
  const { t } = useTranslation();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null);

  const [form, setForm] = useState<CreateExpenseRequest>(() => ({
    title: '',
    category: 'INGREDIENTS',
    expenseType: 'PURCHASE',
    amount: 0,
    vendor: '',
    paymentMethod: 'BANK_TRANSFER',
    referenceCode: '',
    expenseDate: new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }),
    note: ''
  }));

  const getCategoryLabel = (cat: string) => {
    switch (cat) {
      case 'INGREDIENTS': return t('accountant.catIngredients');
      case 'PACKAGING': return t('accountant.catPackaging');
      case 'UTILITIES': return t('accountant.catUtilities');
      case 'STAFF': return t('accountant.catStaff');
      case 'RENT': return t('accountant.catRent');
      case 'MARKETING': return t('accountant.catMarketing');
      default: return t('accountant.catOther');
    }
  };

  const getPaymentMethodLabel = (method: string) => {
    if (method === 'BANK_TRANSFER') return t('accountant.methodBankTransfer');
    if (method === 'QR_TRANSFER') return t('paymentMethod.QR_TRANSFER');
    return t('paymentMethod.CASH');
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return expenses.filter((e) => {
      if (catFilter !== 'ALL' && e.category !== catFilter) return false;
      if (typeFilter !== 'ALL' && e.expenseType !== typeFilter) return false;
      if (!q) return true;
      return (
        e.title.toLowerCase().includes(q) ||
        (e.vendor || '').toLowerCase().includes(q) ||
        (e.referenceCode || '').toLowerCase().includes(q)
      );
    });
  }, [expenses, catFilter, typeFilter, search]);

  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.amount || form.amount <= 0) {
      showNotification(t('accountant.msgExpenseRequired'), 'error');
      return;
    }
    setIsSaving(true);
    try {
      await onCreateExpense(form);
      setIsAddOpen(false);
      setForm({
        title: '',
        category: 'INGREDIENTS',
        expenseType: 'PURCHASE',
        amount: 0,
        vendor: '',
        paymentMethod: 'BANK_TRANSFER',
        referenceCode: '',
        expenseDate: new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }),
        note: ''
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-[2rem] border border-[#EFE9DE] p-6 shadow-2xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-black text-base text-[#1F1D1A]">{t('accountant.expenseSectionTitle')}</h3>
          <p className="text-xs text-[#736B63]">{t('accountant.expenseSectionSub')}</p>
        </div>
        <button
          type="button"
          onClick={() => setIsAddOpen(true)}
          className="cursor-pointer inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-xs transition shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{t('accountant.addExpenseBtn')}</span>
        </button>
      </div>

      {/* Filters */}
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
            placeholder={t('accountant.searchExpensePlaceholder')}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-200 bg-stone-50 text-xs focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={catFilter}
            onChange={(e) => {
              setCatFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 text-xs font-bold text-stone-700"
          >
            <option value="ALL">{t('accountant.allCategories')}</option>
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {getCategoryLabel(c)}
              </option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 text-xs font-bold text-stone-700"
          >
            <option value="ALL">{t('accountant.allExpenseTypes')}</option>
            <option value="PURCHASE">{t('accountant.expenseTypePurchase')}</option>
            <option value="OPERATING">{t('accountant.expenseTypeOperating')}</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-stone-200 text-[11px] uppercase tracking-wider text-stone-400">
              <th className="py-3 px-3">{t('accountant.colExpenseTitle')}</th>
              <th className="py-3 px-3">{t('accountant.colCategory')}</th>
              <th className="py-3 px-3">{t('accountant.colVendor')}</th>
              <th className="py-3 px-3">{t('accountant.colDate')}</th>
              <th className="py-3 px-3">{t('accountant.colMethod')}</th>
              <th className="py-3 px-3 text-right">{t('accountant.colAmount')}</th>
              <th className="py-3 px-3 text-right">{t('accountant.colActions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {paged.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-stone-400">
                  {t('accountant.noExpenses')}
                </td>
              </tr>
            ) : (
              paged.map((exp) => (
                <tr key={exp.id} className="hover:bg-[#FAF7F2]/60 transition">
                  <td className="py-3 px-3">
                    <div className="font-bold text-stone-900">{exp.title}</div>
                    {exp.referenceCode && (
                      <div className="font-mono text-[10px] text-blue-700 font-bold">
                        #{exp.referenceCode}
                      </div>
                    )}
                    {exp.note && <div className="text-[10px] text-stone-400">{exp.note}</div>}
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-semibold text-stone-800">{getCategoryLabel(exp.category)}</div>
                    <span
                      className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        exp.expenseType === 'PURCHASE'
                          ? 'bg-blue-50 text-blue-700'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {exp.expenseType === 'PURCHASE'
                        ? t('accountant.expenseTypePurchase')
                        : t('accountant.expenseTypeOperating')}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-stone-700">{exp.vendor || '—'}</td>
                  <td className="py-3 px-3 font-mono text-stone-600">{exp.expenseDate}</td>
                  <td className="py-3 px-3 text-stone-700">{getPaymentMethodLabel(exp.paymentMethod)}</td>
                  <td className="py-3 px-3 text-right font-black text-rose-700">
                    -{formatCurrency(exp.amount)}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(exp)}
                      className="cursor-pointer p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 transition"
                      title={t('accountant.deleteBtn')}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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
        itemLabel={t('pagination.expenses')}
      />

      {/* Add Expense Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-xs">
          <div className="bg-white w-full max-w-lg rounded-[2rem] border border-[#EFE9DE] shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wallet className="w-4 h-4 text-emerald-600" />
                <h3 className="font-black text-sm text-stone-900">
                  {t('accountant.modalAddExpenseTitle')}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="cursor-pointer p-1.5 rounded-full hover:bg-stone-100 text-stone-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="font-bold text-stone-700 block mb-1">
                  {t('accountant.fieldTitle')}
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder={t('accountant.fieldTitlePlaceholder')}
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50 focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-700 block mb-1">
                    {t('accountant.fieldCategory')}
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-stone-50"
                  >
                    {EXPENSE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {getCategoryLabel(c)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-stone-700 block mb-1">
                    {t('accountant.fieldExpenseType')}
                  </label>
                  <select
                    value={form.expenseType}
                    onChange={(e) => setForm({ ...form, expenseType: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-stone-50"
                  >
                    <option value="PURCHASE">{t('accountant.expenseTypePurchase')}</option>
                    <option value="OPERATING">{t('accountant.expenseTypeOperating')}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-700 block mb-1">
                    {t('accountant.fieldAmount')}
                  </label>
                  <CurrencyInput
                    value={form.amount}
                    onChange={(val) => setForm({ ...form, amount: val })}
                    unit="VNĐ"
                    inputClassName="!py-2 !text-xs"
                  />
                </div>

                <div>
                  <label className="font-bold text-stone-700 block mb-1">
                    {t('accountant.fieldDate')}
                  </label>
                  <input
                    type="date"
                    value={form.expenseDate}
                    onChange={(e) => setForm({ ...form, expenseDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-700 block mb-1">
                    {t('accountant.fieldVendor')}
                  </label>
                  <input
                    type="text"
                    value={form.vendor || ''}
                    onChange={(e) => setForm({ ...form, vendor: e.target.value })}
                    placeholder={t('accountant.fieldVendorPlaceholder')}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50"
                  />
                </div>

                <div>
                  <label className="font-bold text-stone-700 block mb-1">
                    {t('accountant.fieldPaymentMethod')}
                  </label>
                  <select
                    value={form.paymentMethod}
                    onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-stone-50"
                  >
                    <option value="BANK_TRANSFER">{t('accountant.methodBankTransfer')}</option>
                    <option value="QR_TRANSFER">{t('paymentMethod.QR_TRANSFER')}</option>
                    <option value="CASH">{t('paymentMethod.CASH')}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-stone-700 block mb-1">
                  {t('accountant.fieldReference')}
                </label>
                <input
                  type="text"
                  value={form.referenceCode || ''}
                  onChange={(e) => setForm({ ...form, referenceCode: e.target.value })}
                  placeholder={t('accountant.fieldReferencePlaceholder')}
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50 font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-stone-700 block mb-1">
                  {t('accountant.fieldNote')}
                </label>
                <textarea
                  rows={2}
                  value={form.note || ''}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                  placeholder={t('accountant.fieldNotePlaceholder')}
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="cursor-pointer px-4 py-2 rounded-xl border border-stone-200 font-bold text-stone-600 hover:bg-stone-50"
                >
                  {t('admin.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="cursor-pointer px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-xs disabled:opacity-60"
                >
                  {isSaving ? '...' : t('accountant.saveExpenseBtn')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <ConfirmModal
          isOpen={!!deleteTarget}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={async () => {
            await onDeleteExpense(deleteTarget.id);
            setDeleteTarget(null);
          }}
          title={t('accountant.deleteExpenseTitle')}
          message={t('accountant.deleteExpenseMsg', {
            title: deleteTarget.title,
            amount: formatCurrency(deleteTarget.amount)
          })}
          confirmText={t('accountant.deleteBtn')}
          cancelText={t('admin.cancel')}
          variant="danger"
        />
      )}
    </div>
  );
};
