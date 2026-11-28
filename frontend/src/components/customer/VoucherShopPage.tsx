import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Coins,
  Ticket
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ConfirmModal } from '../common/ConfirmModal';
import { Voucher } from '../../types';
import { Pagination } from '../common/Pagination';

export const VoucherShopPage: React.FC = () => {
  const { t } = useTranslation();
  const {
    vouchers = [],
    currentUser,
    loginWithGoogle,
    showNotification,
    redeemVoucher,
    applyVoucher,
    appliedVoucher,
    goToCheckout,
    setCustomerView,
    getLocalizedText,
    formatCurrency,
    goToLogin
  } = useStore();

  const [filterType, setFilterType] = useState<'all' | 'free' | 'points'>('all');
  const [voucherToRedeem, setVoucherToRedeem] = useState<Voucher | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(6);

  const handleConfirmRedeem = () => {
    if (voucherToRedeem) {
      redeemVoucher(voucherToRedeem.code);
      setVoucherToRedeem(null);
    }
  };

  const safeVouchers = vouchers || [];
  const filteredVouchers = safeVouchers.filter((v) => {
    if (filterType === 'free') return (v.pointsCost || 0) === 0;
    if (filterType === 'points') return (v.pointsCost || 0) > 0;
    return true;
  });

  const handleDemoLogin = () => {
    loginWithGoogle(
      'an.nguyen@example.com',
      'Nguyễn Văn An',
      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'
    );
    showNotification('Đã đăng nhập tài khoản mẫu thành công!', 'success', 'Chào mừng Nguyễn Văn An');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      {/* Top Breadcrumb & Header */}
      <div className="flex items-center justify-between border-b border-stone-200/80 pb-4">
        <div>
          <button
            type="button"
            onClick={() => setCustomerView('menu')}
            className="cursor-pointer inline-flex items-center gap-2 text-xs font-bold text-stone-500 hover:text-stone-900 mb-1.5 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t('productPage.backToMenu')}</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
            {t('voucher.title')}
          </h1>
        </div>

        {currentUser ? (
          <div className="flex items-center gap-2 bg-stone-100 px-3.5 py-2 rounded-xl border border-stone-200">
            <span className="text-xs font-medium text-stone-600">{t('points.balance')}:</span>
            <span className="text-xs font-black text-[#D9383A] font-mono">
              {currentUser.points.toLocaleString()} pts ({formatCurrency(currentUser.points)})
            </span>
          </div>
        ) : (
          <button
            type="button"
            onClick={goToLogin}
            className="cursor-pointer bg-[#D9383A] hover:bg-[#c42f31] text-white text-xs font-bold px-4 py-2 rounded-xl transition shadow-xs"
          >
            {t('nav.login')}
          </button>
        )}
      </div>

      {/* Hero Banner: Architectural Aesthetic with Hairline Accents */}
      <div className="bg-stone-900 text-white rounded-2xl p-8 border border-stone-800 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl text-center md:text-left">
          <div className="inline-flex items-center gap-2 text-[#EAA023] text-xs font-bold uppercase tracking-widest">
            <span className="w-5 h-px bg-[#EAA023]" />
            <span>Đặc Quyền Thành Viên</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight text-white">
            Tích Điểm Thưởng & Đổi Voucher
          </h2>
          <p className="text-xs sm:text-sm text-stone-300 leading-relaxed font-normal">
            Quy đổi chuẩn 1:1: <strong>100 điểm = 100 đ</strong>, <strong>1.000 điểm = 1.000 đ</strong>. 
            Mọi đơn hàng giao tận nơi hoặc tại quầy đều được tặng <strong>5% giá trị đơn hàng</strong> vào ví.
          </p>
        </div>

        {currentUser ? (
          <div className="bg-stone-800/80 p-5 rounded-xl border border-stone-700 text-center space-y-1.5 shrink-0">
            <div className="text-[11px] uppercase font-bold tracking-wider text-stone-400">
              Số dư điểm của bạn
            </div>
            <div className="text-3xl sm:text-4xl font-black text-white font-mono">
              {currentUser.points.toLocaleString()}
            </div>
            <div className="text-xs text-[#EAA023] font-bold">
              Tương đương {formatCurrency(currentUser.points)}
            </div>
          </div>
        ) : (
          <div className="bg-stone-800/80 p-5 rounded-xl border border-stone-700 text-center space-y-2 shrink-0">
            <div className="text-xs font-bold text-stone-300">Chưa đăng nhập tài khoản</div>
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={handleDemoLogin}
                className="cursor-pointer bg-amber-500 hover:bg-amber-600 text-stone-900 px-3.5 py-2 rounded-lg font-bold text-xs transition"
              >
                Dùng tài khoản mẫu
              </button>
              <button
                type="button"
                onClick={goToLogin}
                className="cursor-pointer bg-white text-stone-900 hover:bg-stone-100 px-3.5 py-2 rounded-lg font-bold text-xs transition"
              >
                Đăng nhập ngay
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setFilterType('all');
            setCurrentPage(1);
          }}
          className={`cursor-pointer px-3.5 py-1.5 rounded-lg text-xs font-bold transition border ${
            filterType === 'all'
              ? 'bg-stone-900 text-white border-stone-900'
              : 'bg-white text-stone-600 hover:bg-stone-50 border-stone-200'
          }`}
        >
          Tất cả ({safeVouchers.length})
        </button>

        <button
          type="button"
          onClick={() => {
            setFilterType('free');
            setCurrentPage(1);
          }}
          className={`cursor-pointer px-3.5 py-1.5 rounded-lg text-xs font-bold transition border ${
            filterType === 'free'
              ? 'bg-stone-900 text-white border-stone-900'
              : 'bg-white text-stone-600 hover:bg-stone-50 border-stone-200'
          }`}
        >
          Voucher miễn phí (0 điểm)
        </button>

        <button
          type="button"
          onClick={() => {
            setFilterType('points');
            setCurrentPage(1);
          }}
          className={`cursor-pointer px-3.5 py-1.5 rounded-lg text-xs font-bold transition border ${
            filterType === 'points'
              ? 'bg-stone-900 text-white border-stone-900'
              : 'bg-white text-stone-600 hover:bg-stone-50 border-stone-200'
          }`}
        >
          Đổi bằng điểm thưởng
        </button>
      </div>

      {/* Vouchers Grid with Clean Ticket Coupon Styling */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredVouchers.length === 0 ? (
          <div className="col-span-full bg-white rounded-2xl p-12 border border-dashed border-stone-200 text-center space-y-3">
            <Ticket className="w-10 h-10 text-stone-300 mx-auto" />
            <h3 className="text-sm font-bold text-stone-800">Không có mã giảm giá nào phù hợp</h3>
            <p className="text-xs text-stone-500">
              Hãy thử chọn bộ lọc "Tất cả" để khám phá thêm các voucher hấp dẫn khác.
            </p>
            <button
              type="button"
              onClick={() => setFilterType('all')}
              className="cursor-pointer px-4 py-2 bg-stone-900 text-white rounded-xl text-xs font-bold transition hover:bg-[#D9383A]"
            >
              Xem tất cả voucher ({safeVouchers.length})
            </button>
          </div>
        ) : (
          (() => {
            const totalVouchers = filteredVouchers.length;
            const totalPages = Math.ceil(totalVouchers / pageSize) || 1;
            const safePage = Math.min(Math.max(1, currentPage), totalPages);
            const paginatedVouchers = filteredVouchers.slice((safePage - 1) * pageSize, safePage * pageSize);

            return (
              <>
                {paginatedVouchers.map((voucher) => {
                  const isApplied = appliedVoucher?.code === voucher.code;
                  const canAfford = currentUser && currentUser.points >= voucher.pointsCost;

                  return (
                    <div
                      key={voucher.id}
                      className={`relative bg-white rounded-2xl p-5 border transition-all duration-200 shadow-2xs hover:shadow-sm flex flex-col justify-between gap-4 ${
                        isApplied
                          ? 'border-emerald-600 bg-emerald-50/20'
                          : 'border-stone-200/90 hover:border-stone-400'
                      }`}
                    >
                      {/* Ticket Top Info */}
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-black text-xs text-[#D9383A] bg-red-50 border border-red-200 px-2.5 py-0.5 rounded-md">
                              {voucher.code}
                            </span>
                            <span className="text-[10px] text-stone-400 font-mono">
                              {voucher.publicId}
                            </span>
                          </div>

                          {voucher.pointsCost === 0 ? (
                            <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded">
                              {t('voucher.freeVoucher')}
                            </span>
                          ) : (
                            <span className="text-[11px] font-bold text-amber-900 bg-amber-50 border border-amber-300 px-2.5 py-0.5 rounded font-mono">
                              {voucher.pointsCost.toLocaleString()} {t('voucher.points')}
                            </span>
                          )}
                        </div>

                        <div>
                          <h3 className="font-bold text-sm text-stone-900 leading-snug">
                            {getLocalizedText(voucher.title)}
                          </h3>
                          <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                            {getLocalizedText(voucher.description)}
                          </p>
                        </div>

                        {/* Terms & Expiry */}
                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-stone-400 pt-2 border-t border-stone-100">
                          <span>
                            {t('voucher.minOrder')}: <strong className="text-stone-700">{formatCurrency(voucher.minOrderAmount)}</strong>
                          </span>
                          {voucher.maxDiscount && (
                            <span>
                              • {t('voucher.maxDiscount')}: <strong className="text-stone-700">{formatCurrency(voucher.maxDiscount)}</strong>
                            </span>
                          )}
                          {voucher.expiresAt && (
                            <span className="text-stone-500 font-medium">
                              Hạn: 31/12/2026
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Action Buttons Row */}
                      <div className="flex items-center gap-2.5 pt-3 border-t border-dashed border-stone-200">
                        {voucher.pointsCost > 0 ? (
                          <button
                            type="button"
                            onClick={() => setVoucherToRedeem(voucher)}
                            disabled={!canAfford}
                            className="cursor-pointer flex-1 py-2 px-3 rounded-lg border border-amber-300 text-amber-900 bg-amber-50/70 hover:bg-amber-100 text-xs font-bold transition disabled:opacity-40 text-center"
                          >
                            {t('voucher.redeemWithPoints')}
                          </button>
                        ) : null}

                        <button
                          type="button"
                          onClick={() => {
                            applyVoucher(voucher.code);
                            goToCheckout();
                          }}
                          className={`cursor-pointer flex-1 py-2 px-3 rounded-lg text-xs font-bold shadow-2xs transition text-center flex items-center justify-center gap-1.5 ${
                            isApplied
                              ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                              : 'bg-[#D9383A] hover:bg-[#c42f31] text-white'
                          }`}
                        >
                          {isApplied ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{t('voucher.applied')}</span>
                            </>
                          ) : (
                            <span>Áp Dụng Cho Đơn Hàng</span>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </>
            );
          })()
        )}
      </div>

      {/* Pagination Controls */}
      {filteredVouchers.length > 0 && (
        <Pagination
          currentPage={Math.min(Math.max(1, currentPage), Math.ceil(filteredVouchers.length / pageSize) || 1)}
          totalPages={Math.ceil(filteredVouchers.length / pageSize) || 1}
          totalItems={filteredVouchers.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={(newSize) => {
            setPageSize(newSize);
            setCurrentPage(1);
          }}
          pageSizeOptions={[6, 12, 18]}
          itemLabel={t('pagination.vouchers')}
        />
      )}

      {/* Benefits Footer with Clean Hairline Separators */}
      <div className="bg-stone-50 p-6 rounded-2xl border border-stone-200 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-1">
          <div className="font-bold text-xs text-stone-900">Quy đổi 1:1 minh bạch</div>
          <p className="text-[11px] text-stone-500 leading-relaxed">
            100 điểm = 100 VNĐ, 1.000 điểm = 1.000 VNĐ. Khách hàng có thể trừ trực tiếp vào hóa đơn bất kỳ lúc nào.
          </p>
        </div>

        <div className="space-y-1 md:border-l md:border-stone-200 md:pl-6">
          <div className="font-bold text-xs text-stone-900">Tặng 5% điểm mỗi đơn</div>
          <p className="text-[11px] text-stone-500 leading-relaxed">
            Đơn giao tận nơi hay đặt tại quầy POS đều được tự động cộng 5% điểm thưởng vào ví thành viên.
          </p>
        </div>

        <div className="space-y-1 md:border-l md:border-stone-200 md:pl-6">
          <div className="font-bold text-xs text-stone-900">Điểm dùng trọn đời</div>
          <p className="text-[11px] text-stone-500 leading-relaxed">
            Điểm thưởng tích lũy trong tài khoản Google không bao giờ hết hạn hay phát sinh phí duy trì.
          </p>
        </div>
      </div>

      {/* Confirmation Modal for Voucher Redemption */}
      <ConfirmModal
        isOpen={!!voucherToRedeem}
        title="Xác nhận đổi Voucher"
        variant="voucher"
        confirmText="Xác nhận đổi ngay"
        cancelText="Để sau"
        message={
          voucherToRedeem ? (
            <div className="space-y-2">
              <p>
                Bạn có chắc chắn muốn dùng <strong className="text-[#D9383A]">{voucherToRedeem.pointsCost.toLocaleString()} điểm</strong> ({formatCurrency(voucherToRedeem.pointsCost)}) để đổi mã giảm giá <strong className="font-mono text-stone-900">{voucherToRedeem.code}</strong>?
              </p>
              <div className="bg-white p-2.5 rounded-xl border border-stone-200 text-xs text-stone-600">
                <span className="font-bold text-stone-800">{getLocalizedText(voucherToRedeem.title)}</span>
                <p className="text-[11px] text-stone-500 mt-0.5">{getLocalizedText(voucherToRedeem.description)}</p>
              </div>
              <p className="text-[11px] text-stone-500">
                Điểm thưởng sẽ được trừ trực tiếp vào ví sau khi bạn xác nhận.
              </p>
            </div>
          ) : ''
        }
        onConfirm={handleConfirmRedeem}
        onCancel={() => setVoucherToRedeem(null)}
      />
    </div>
  );
};
