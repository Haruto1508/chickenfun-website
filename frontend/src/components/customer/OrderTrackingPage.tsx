import React, { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CheckCircle2,
  Clock,
  MapPin,
  ShoppingBag,
  ArrowLeft,
  Printer,
  Copy,
  Check,
  Phone,
  Flame,
  ChefHat,
  Package,
  Bike,
  QrCode,
  RefreshCw,
  ShieldCheck
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { OrderStatus, SepayConfig } from '../../types';
import { orderService, buildSepayQrUrl } from '../../services/orderService';
import { MockStorage } from '../../mock/mockStorage';

export const OrderTrackingPage: React.FC = () => {
  const { t } = useTranslation();
  const {
    activeOrder,
    isMock,
    syncUpdatedOrder,
    setCustomerView,
    formatCurrency,
    showNotification,
    getLocalizedText
  } = useStore();
  const [copied, setCopied] = useState(false);
  const [copiedPaymentCode, setCopiedPaymentCode] = useState(false);
  const [sepayConfig, setSepayConfig] = useState<SepayConfig | null>(null);
  const [isCheckingPayment, setIsCheckingPayment] = useState(false);

  const isWaitingSepayQr =
    activeOrder?.paymentMethod === 'QR_TRANSFER' && activeOrder?.paymentStatus === 'PENDING';

  const transferContent =
    activeOrder?.paymentCode || activeOrder?.orderNumber?.replace(/-/g, '') || '';

  const checkPaymentStatus = useCallback(async () => {
    if (!activeOrder) return;
    setIsCheckingPayment(true);
    try {
      const targetId = activeOrder.publicId || activeOrder.id;
      const latest = await orderService.getOrderById(targetId);
      if (latest) {
        syncUpdatedOrder(latest);
        if (latest.paymentStatus === 'PAID') {
          showNotification(
            `Đã nhận thanh toán ${formatCurrency(latest.totalAmount)} cho đơn ${latest.orderNumber}!`,
            'success',
            'Thanh toán thành công'
          );
        }
      }
    } catch (err) {
      console.warn('Error polling payment status:', err);
    } finally {
      setIsCheckingPayment(false);
    }
  }, [activeOrder, syncUpdatedOrder, showNotification, formatCurrency]);

  useEffect(() => {
    if (!isWaitingSepayQr) return;
    orderService.getSepayConfig().then(setSepayConfig);
  }, [isWaitingSepayQr]);

  useEffect(() => {
    if (!isWaitingSepayQr || isMock) return;
    const interval = setInterval(() => {
      checkPaymentStatus();
    }, 3000);
    return () => clearInterval(interval);
  }, [isWaitingSepayQr, isMock, checkPaymentStatus]);

  const handleSimulateMockPaid = () => {
    if (!activeOrder) return;
    const updated = MockStorage.markOrderPaid(activeOrder.publicId || activeOrder.id);
    if (updated) {
      syncUpdatedOrder(updated);
      showNotification('Đã mô phỏng xác nhận thanh toán VietQR thành công!', 'success', 'Mock SePay');
    }
  };

  if (!activeOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-xl font-black text-stone-800">Không tìm thấy thông tin đơn hàng</h2>
        <button
          type="button"
          onClick={() => setCustomerView('menu')}
          className="cursor-pointer bg-[#D9383A] text-white px-5 py-2.5 rounded-xl font-bold text-xs"
        >
          {t('productPage.backToMenu')}
        </button>
      </div>
    );
  }

  const handleCopyOrderNumber = () => {
    navigator.clipboard.writeText(activeOrder.orderNumber);
    setCopied(true);
    showNotification(`Đã sao chép Mã đơn hàng: ${activeOrder.orderNumber}`, 'info');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyPaymentCode = () => {
    if (!transferContent) return;
    navigator.clipboard.writeText(transferContent);
    setCopiedPaymentCode(true);
    showNotification(`Đã sao chép nội dung chuyển khoản: ${transferContent}`, 'info');
    setTimeout(() => setCopiedPaymentCode(false), 2000);
  };

  const sepayQrUrl =
    sepayConfig && sepayConfig.enabled && transferContent
      ? buildSepayQrUrl(sepayConfig, activeOrder.totalAmount, transferContent)
      : null;

  const steps: { key: OrderStatus; label: string; icon: React.ReactNode }[] = [
    { key: 'PENDING', label: 'Tiếp nhận', icon: <CheckCircle2 className="w-4 h-4" /> },
    { key: 'PREPARING', label: 'Đang chiên gà', icon: <ChefHat className="w-4 h-4" /> },
    { key: 'READY', label: 'Đóng gói xong', icon: <Package className="w-4 h-4" /> },
    { key: 'DELIVERING', label: 'Đang giao tới', icon: <Bike className="w-4 h-4" /> },
    { key: 'COMPLETED', label: 'Đã hoàn thành', icon: <Flame className="w-4 h-4" /> }
  ];

  const currentStepIdx = steps.findIndex((s) => s.key === activeOrder.status);
  const activeIdx = currentStepIdx >= 0 ? currentStepIdx : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
      {/* Top Bar with Back to Menu */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setCustomerView('menu')}
          className="cursor-pointer inline-flex items-center gap-2 text-xs font-bold text-stone-600 hover:text-[#D9383A] bg-stone-100 hover:bg-stone-200/80 px-4 py-2 rounded-2xl transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('productPage.backToMenu')}</span>
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-bold text-stone-600 bg-white border border-stone-200 hover:bg-stone-50 px-3.5 py-2 rounded-xl transition"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>In đơn hàng</span>
        </button>
      </div>

      {/* Success Celebration Hero */}
      <div className="bg-stone-900 text-white rounded-2xl p-8 text-center space-y-4 shadow-sm border border-stone-800">
        <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto text-emerald-400">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            {t('checkoutPage.orderSuccessHeading')}
          </h1>
          <p className="text-stone-300 text-xs sm:text-sm max-w-lg mx-auto font-normal">
            {t('checkoutPage.orderSuccessText')}
          </p>
        </div>

        {/* Order Number Pill */}
        <div className="inline-flex items-center gap-2 bg-stone-800 px-4 py-2 rounded-xl border border-stone-700 text-xs font-mono">
          <span className="text-stone-400">Mã đơn hàng:</span>
          <span className="font-bold text-white select-all">{activeOrder.orderNumber}</span>
          <button
            type="button"
            onClick={handleCopyOrderNumber}
            className="cursor-pointer p-1 hover:bg-stone-700 rounded-md transition text-stone-400 hover:text-white"
            title="Sao chép mã đơn"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Loyalty Points Gained Tag */}
        {activeOrder.pointsEarned > 0 && (
          <div className="pt-1">
            <span className="inline-flex items-center gap-1.5 bg-stone-800 text-amber-300 border border-amber-400/30 px-3.5 py-1 rounded-full text-xs font-bold">
              Tích lũy thành công +{activeOrder.pointsEarned.toLocaleString()} điểm thưởng (5%)
            </span>
          </div>
        )}
      </div>

      {/* SePay VietQR Payment Panel */}
      {activeOrder.paymentMethod === 'QR_TRANSFER' && (
        <div
          className={`rounded-2xl border p-6 shadow-xs transition-all ${
            activeOrder.paymentStatus === 'PAID'
              ? 'bg-emerald-50 border-emerald-200'
              : 'bg-white border-amber-200'
          }`}
        >
          {activeOrder.paymentStatus === 'PAID' ? (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-black text-sm text-emerald-950">
                    Đã xác nhận thanh toán VietQR thành công
                  </h3>
                  <p className="text-xs text-emerald-800">
                    Số tiền {formatCurrency(activeOrder.totalAmount)} đã được ghi nhận tự động qua SePay.
                  </p>
                </div>
              </div>
              <span className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-black uppercase tracking-wider">
                PAID
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5 flex flex-col items-center space-y-2">
                {sepayQrUrl ? (
                  <div className="bg-white p-3 rounded-2xl border border-stone-200 shadow-xs">
                    <img
                      src={sepayQrUrl}
                      alt="VietQR SePay"
                      className="w-52 h-52 object-contain rounded-xl"
                    />
                  </div>
                ) : (
                  <div className="w-52 h-52 bg-stone-100 rounded-2xl flex flex-col items-center justify-center text-stone-400 gap-2">
                    <QrCode className="w-12 h-12" />
                    <span className="text-xs">Đang tạo mã VietQR...</span>
                  </div>
                )}
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
                  <RefreshCw className="w-3 h-3 animate-spin" />
                  <span>Đang chờ chuyển khoản (tự động cập nhật)</span>
                </div>
              </div>

              <div className="md:col-span-7 space-y-4">
                <div className="space-y-1">
                  <span className="text-[11px] font-black uppercase tracking-wider text-[#D9383A]">
                    Thanh toán chuyển khoản QR (SePay)
                  </span>
                  <h3 className="text-lg font-black text-stone-900">
                    Quét mã VietQR bằng ứng dụng Ngân hàng
                  </h3>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Hệ thống tự động điền sẵn số tiền và nội dung chuyển khoản. Vui lòng giữ nguyên nội dung để đơn hàng được xác nhận ngay lập tức.
                  </p>
                </div>

                <div className="bg-stone-50 rounded-2xl border border-stone-200/80 p-4 space-y-2.5 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-stone-500">Ngân hàng:</span>
                    <strong className="text-stone-900">{sepayConfig?.bankCode || 'MBBank'}</strong>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-stone-500">Số tài khoản:</span>
                    <strong className="font-mono text-stone-900 select-all">
                      {sepayConfig?.accountNumber || '---'}
                    </strong>
                  </div>
                  {sepayConfig?.accountName && (
                    <div className="flex justify-between items-center">
                      <span className="text-stone-500">Chủ tài khoản:</span>
                      <strong className="text-stone-900">{sepayConfig.accountName}</strong>
                    </div>
                  )}
                  <div className="flex justify-between items-center">
                    <span className="text-stone-500">Số tiền:</span>
                    <strong className="text-base font-black text-[#D9383A]">
                      {formatCurrency(activeOrder.totalAmount)}
                    </strong>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-stone-200">
                    <span className="text-stone-500">Nội dung CK:</span>
                    <div className="flex items-center gap-1.5">
                      <strong className="font-mono text-stone-900 bg-amber-100 px-2.5 py-1 rounded-lg select-all">
                        {transferContent}
                      </strong>
                      <button
                        type="button"
                        onClick={handleCopyPaymentCode}
                        className="cursor-pointer p-1.5 rounded-lg bg-white border border-stone-200 hover:bg-stone-100 text-stone-600"
                        title="Sao chép nội dung"
                      >
                        {copiedPaymentCode ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={checkPaymentStatus}
                    disabled={isCheckingPayment}
                    className="cursor-pointer inline-flex items-center gap-2 bg-stone-900 hover:bg-stone-800 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition disabled:opacity-60"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isCheckingPayment ? 'animate-spin' : ''}`} />
                    <span>Tôi đã chuyển khoản (Kiểm tra ngay)</span>
                  </button>
                  {isMock && (
                    <button
                      type="button"
                      onClick={handleSimulateMockPaid}
                      className="cursor-pointer inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Giả lập đã thanh toán (Mock)</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Order Status Stepper */}
      <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-2xs space-y-5">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#D9383A]" />
            <span className="font-bold text-xs text-stone-800 uppercase tracking-wider">
              {t('checkoutPage.orderStatus')}: <span className="text-[#D9383A]">{t(`status.${activeOrder.status}`)}</span>
            </span>
          </div>
          <span className="text-xs text-stone-500 font-medium">
            Mã đơn: <strong className="text-stone-900">{activeOrder.orderNumber}</strong>
          </span>
        </div>

        <div className="grid grid-cols-5 gap-1 sm:gap-2 text-center pt-2">
          {steps.map((s, idx) => {
            const isDone = idx <= activeIdx;
            const isCurrent = idx === activeIdx;
            return (
              <div key={s.key} className="space-y-1.5 sm:space-y-2">
                <div
                  className={`w-7 h-7 sm:w-9 sm:h-9 mx-auto rounded-lg sm:rounded-xl flex items-center justify-center font-bold text-[10px] sm:text-xs transition-all ${
                    isCurrent
                      ? 'bg-[#D9383A] text-white ring-2 sm:ring-4 ring-red-50 shadow-xs'
                      : isDone
                      ? 'bg-stone-900 text-white'
                      : 'bg-stone-100 text-stone-400'
                  }`}
                >
                  {idx + 1}
                </div>
                <div
                  className={`text-[9px] sm:text-[11px] font-semibold leading-tight break-words ${
                    isCurrent
                      ? 'text-[#D9383A]'
                      : isDone
                      ? 'text-stone-800'
                      : 'text-stone-400'
                  }`}
                >
                  {s.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Delivery & Order Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Recipient & Saved Address Info */}
        <div className="bg-white p-6 rounded-[2rem] border border-stone-200/80 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-stone-900 font-black text-xs uppercase tracking-wider border-b border-stone-100 pb-3">
            <MapPin className="w-4 h-4 text-[#D9383A]" />
            <span>Địa Chỉ Nhận Hàng</span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="font-black text-stone-900 text-sm">
              {activeOrder.customerName}
            </div>
            {activeOrder.customerPhone && (
              <div className="text-stone-600 flex items-center gap-1.5 font-mono">
                <Phone className="w-3.5 h-3.5 text-stone-400" />
                <span>{activeOrder.customerPhone}</span>
              </div>
            )}
            <div className="text-stone-600 leading-relaxed pt-1">
              {activeOrder.deliveryAddress}
            </div>
            {activeOrder.customerNote && (
              <div className="bg-amber-50 p-3 rounded-xl border border-amber-200/60 text-amber-900 text-[11px] italic mt-2">
                <strong>Ghi chú:</strong> {activeOrder.customerNote}
              </div>
            )}
          </div>
        </div>

        {/* Payment Summary */}
        <div className="bg-white p-6 rounded-[2rem] border border-stone-200/80 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-stone-900 font-black text-xs uppercase tracking-wider border-b border-stone-100 pb-3">
            <ShoppingBag className="w-4 h-4 text-[#EAA023]" />
            <span>Tóm Tắt Đơn Hàng</span>
          </div>

          <div className="space-y-2 text-xs text-stone-600">
            <div className="flex justify-between">
              <span>Hình thức:</span>
              <strong className="text-stone-800">
                {activeOrder.orderType === 'DELIVERY' ? 'Giao tận nơi' : 'Lấy tại quầy'}
              </strong>
            </div>
            <div className="flex justify-between">
              <span>Thanh toán:</span>
              <strong className="text-stone-800">
                {t(`paymentMethod.${activeOrder.paymentMethod}`)} ({t(`paymentStatus.${activeOrder.paymentStatus}`)})
              </strong>
            </div>
            <div className="flex justify-between">
              <span>Tạm tính món:</span>
              <span>{formatCurrency(activeOrder.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Phí giao hàng:</span>
              <span>{formatCurrency(activeOrder.deliveryFee)}</span>
            </div>
            {activeOrder.voucherDiscount > 0 && (
              <div className="flex justify-between text-emerald-600 font-bold">
                <span>Voucher ({activeOrder.voucherCode}):</span>
                <span>-{formatCurrency(activeOrder.voucherDiscount)}</span>
              </div>
            )}
            {activeOrder.pointsDiscount > 0 && (
              <div className="flex justify-between text-amber-700 font-bold">
                <span>Điểm thưởng ({activeOrder.pointsUsed} pts):</span>
                <span>-{formatCurrency(activeOrder.pointsDiscount)}</span>
              </div>
            )}
            <div className="pt-2 border-t border-stone-200 flex justify-between items-baseline">
              <span className="font-extrabold text-stone-900 text-sm">Tổng cộng:</span>
              <span className="text-xl font-black text-[#D9383A]">
                {formatCurrency(activeOrder.totalAmount)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Ordered Items List */}
      <div className="bg-white p-6 rounded-[2rem] border border-stone-200/80 shadow-xs space-y-4">
        <h3 className="font-black text-xs text-stone-900 uppercase tracking-wider border-b border-stone-100 pb-3">
          Chi Tiết Các Món Đã Đặt ({activeOrder.items.length})
        </h3>

        <div className="divide-y divide-stone-100 text-xs">
          {activeOrder.items.map((item, idx) => (
            <div key={idx} className="py-3 flex items-start justify-between gap-3">
              <div className="space-y-0.5">
                <div className="font-extrabold text-stone-900">
                  {item.quantity}x {getLocalizedText(item.productName)}
                </div>
                {item.customizationNote && (
                  <div className="text-[11px] text-stone-500">
                    {item.customizationNote}
                  </div>
                )}
              </div>
              <div className="font-black text-stone-900">
                {formatCurrency(item.totalPrice)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Action */}
      <div className="text-center pt-2">
        <button
          type="button"
          onClick={() => setCustomerView('menu')}
          className="cursor-pointer bg-[#D9383A] hover:bg-[#c42f31] text-white font-extrabold px-8 py-4 rounded-2xl text-xs sm:text-sm shadow-md transition active:scale-95"
        >
          {t('checkoutPage.continueShopping')}
        </button>
      </div>
    </div>
  );
};
