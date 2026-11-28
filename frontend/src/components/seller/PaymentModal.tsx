import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { X, DollarSign, QrCode, CreditCard, CheckCircle2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { CartItem, OrderType, PaymentMethod, Order, User } from '../../types';
import { CurrencyInput } from '../common/CurrencyInput';

interface PaymentModalProps {
  orderType: OrderType;
  customerName: string;
  linkedMember?: User | null;
  ticketItems: CartItem[];
  subtotal: number;
  tax: number;
  voucherCode?: string;
  voucherDiscount?: number;
  pointsUsed?: number;
  pointsDiscount?: number;
  totalDue: number;
  onClose: () => void;
  onPaymentComplete: (order: Order) => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  orderType,
  customerName,
  linkedMember,
  ticketItems,
  subtotal,
  tax,
  voucherCode,
  voucherDiscount = 0,
  pointsUsed = 0,
  pointsDiscount = 0,
  totalDue,
  onClose,
  onPaymentComplete
}) => {
  const { t } = useTranslation();
  const { placeOrder, formatCurrency, showNotification } = useStore();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
  const [cashGiven, setCashGiven] = useState<number>(totalDue);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const changeReturn = Math.max(0, cashGiven - totalDue);

  const handleQuickMoney = (amount: number) => {
    setCashGiven(amount);
  };

  const handleConfirmPayment = async () => {
    if (paymentMethod === 'CASH' && cashGiven < totalDue) {
      showNotification(t('messages.insufficientCash'), 'error');
      return;
    }

    setIsProcessing(true);
    try {
      const orderItems = ticketItems.map((item) => ({
        id: item.cartItemId,
        productId: item.productId,
        productPublicId: item.productPublicId,
        productName: item.product.name,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        customizationNote: [
          item.customization.spiceLevel,
          item.customization.drink,
          item.customization.side,
          item.customization.customerNote
        ]
          .filter(Boolean)
          .join(', '),
        totalPrice: item.totalPrice
      }));

      const newOrder = await placeOrder({
        orderType,
        userId: linkedMember?.id,
        userPublicId: linkedMember?.publicId,
        customerName: linkedMember?.name || customerName || 'Khách lẻ',
        customerPhone: linkedMember?.phone,
        items: orderItems,
        subtotal,
        tax,
        deliveryFee: 0,
        discount: voucherDiscount + pointsDiscount,
        voucherCode,
        voucherDiscount,
        pointsUsed,
        pointsDiscount,
        pointsEarned: Math.round(subtotal * 0.05),
        totalAmount: totalDue,
        status: 'PREPARING',
        paymentMethod,
        paymentStatus: 'PAID',
        cashierName: 'Nguyễn Mai Linh (Quầy 01)'
      });

      onPaymentComplete(newOrder);
    } catch (err) {
      console.error('Payment error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-md rounded-[2.25rem] shadow-[0_25px_60px_rgba(0,0,0,0.2)] overflow-hidden border border-[#EFE9DE] flex flex-col">
        {/* Modal Header */}
        <div className="bg-white p-5 px-6 flex items-center justify-between border-b border-[#EFE9DE]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#FFF1F0] flex items-center justify-center text-[#D9383A]">
              <DollarSign className="w-4 h-4" />
            </div>
            <h2 className="font-black text-base text-[#1F1D1A]">{t('seller.paymentTitle')}</h2>
          </div>
          <button
            onClick={onClose}
            className="cursor-pointer p-1.5 rounded-full hover:bg-[#FAF7F2] text-[#736B63] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4">
          {/* Total Amount Due Soft Card */}
          <div className="bg-[#FAF7F2] p-4 rounded-2xl border border-[#EFE9DE] text-center">
            <span className="block text-xs font-bold text-[#736B63] uppercase tracking-wide">
              {t('seller.totalDue')}
            </span>
            <span className="text-3xl font-black text-[#D9383A] mt-0.5 block tracking-tight">
              {formatCurrency(totalDue)}
            </span>
            {(voucherDiscount > 0 || pointsDiscount > 0) && (
              <div className="text-[11px] text-green-700 font-bold mt-1">
                Đã giảm: {formatCurrency(voucherDiscount + pointsDiscount)}
              </div>
            )}
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#1F1D1A] uppercase tracking-wide">
              {t('seller.payMethodTitle')}
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('CASH')}
                className={`cursor-pointer p-3 rounded-2xl border flex flex-col items-center gap-1.5 text-xs font-bold transition duration-200 ${
                  paymentMethod === 'CASH'
                    ? 'border-[#D9383A] bg-[#FFF1F0] text-[#D9383A] shadow-2xs'
                    : 'border-[#EFE9DE] text-[#736B63] hover:bg-[#FAF7F2]'
                }`}
              >
                <DollarSign className="w-4 h-4" />
                {t('seller.methodCash')}
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('QR_TRANSFER')}
                className={`cursor-pointer p-3 rounded-2xl border flex flex-col items-center gap-1.5 text-xs font-bold transition duration-200 ${
                  paymentMethod === 'QR_TRANSFER'
                    ? 'border-[#D9383A] bg-[#FFF1F0] text-[#D9383A] shadow-2xs'
                    : 'border-[#EFE9DE] text-[#736B63] hover:bg-[#FAF7F2]'
                }`}
              >
                <QrCode className="w-4 h-4" />
                {t('seller.methodQR')}
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('CARD')}
                className={`cursor-pointer p-3 rounded-2xl border flex flex-col items-center gap-1.5 text-xs font-bold transition duration-200 ${
                  paymentMethod === 'CARD'
                    ? 'border-[#D9383A] bg-[#FFF1F0] text-[#D9383A] shadow-2xs'
                    : 'border-[#EFE9DE] text-[#736B63] hover:bg-[#FAF7F2]'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                {t('seller.methodCard')}
              </button>
            </div>
          </div>

          {/* Cash Payment Details */}
          {paymentMethod === 'CASH' && (
            <div className="space-y-3 bg-[#FAF7F2] p-4 rounded-2xl border border-[#EFE9DE]">
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-bold text-[#1F1D1A]">
                    {t('seller.amountReceived')}
                  </label>
                  <button
                    type="button"
                    onClick={() => setCashGiven(totalDue)}
                    className="cursor-pointer text-[11px] font-bold text-[#D9383A] hover:underline"
                  >
                    Khách đưa đủ ({formatCurrency(totalDue)})
                  </button>
                </div>
                <CurrencyInput
                  value={cashGiven}
                  onChange={setCashGiven}
                  placeholder="Nhập số tiền khách đưa..."
                  unit="VNĐ"
                  autoFocus
                />
              </div>

              {/* Quick Cash Buttons */}
              <div className="grid grid-cols-4 gap-2">
                {[50000, 100000, 200000, 500000].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => handleQuickMoney(val)}
                    className={`cursor-pointer py-1.5 px-2 bg-white border rounded-xl text-xs font-bold transition shadow-2xs ${
                      cashGiven === val
                        ? 'border-[#D9383A] bg-[#FFF1F0] text-[#D9383A]'
                        : 'border-[#EFE9DE] text-[#1F1D1A] hover:border-[#D9383A]'
                    }`}
                  >
                    {val / 1000}k VNĐ
                  </button>
                ))}
              </div>

              {/* Calculated Change Return */}
              <div className="flex justify-between items-center pt-2.5 border-t border-[#EFE9DE]">
                <span className="text-xs font-bold text-[#736B63]">
                  {t('seller.changeToReturn')}:
                </span>
                <span className={`text-base font-black ${changeReturn < 0 ? 'text-[#D9383A]' : 'text-green-700'}`}>
                  {changeReturn < 0 ? `Còn thiếu: ${formatCurrency(Math.abs(changeReturn))}` : formatCurrency(changeReturn)}
                </span>
              </div>
            </div>
          )}

          {/* QR VietQR View */}
          {paymentMethod === 'QR_TRANSFER' && (
            <div className="bg-[#FAF7F2] p-4 rounded-2xl border border-[#EFE9DE] text-center space-y-2.5">
              <p className="text-xs text-[#736B63] font-medium">
                {t('seller.scanQrPrompt')}
              </p>
              <div className="w-36 h-36 mx-auto bg-white p-2.5 rounded-2xl border border-[#EFE9DE] shadow-xs flex items-center justify-center">
                <div className="relative">
                  <QrCode className="w-28 h-28 text-stone-800" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="bg-[#D9383A] text-white text-[9px] font-black px-1.5 py-0.5 rounded-md shadow-xs">
                      VietQR
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-[#736B63] font-mono">
                TPBank: 0314999888 - CHICKENFUN
              </p>
            </div>
          )}

          {/* Card Terminal View */}
          {paymentMethod === 'CARD' && (
            <div className="bg-[#FAF7F2] p-4 rounded-2xl border border-[#EFE9DE] text-center space-y-2">
              <CreditCard className="w-10 h-10 text-[#D9383A] mx-auto" />
              <p className="text-xs font-bold text-[#1F1D1A]">
                Chạm thẻ / Chèn chip vào máy POS
              </p>
              <p className="text-[11px] text-[#736B63]">
                Hỗ trợ Visa, Mastercard, JCB, Napas
              </p>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 px-6 bg-[#FAF7F2] border-t border-[#EFE9DE]">
          <button
            onClick={handleConfirmPayment}
            disabled={isProcessing}
            className="cursor-pointer w-full bg-[#D9383A] hover:bg-[#C52B2D] text-white font-black py-3.5 rounded-2xl shadow-[0_4px_16px_rgba(217,56,58,0.25)] flex items-center justify-center gap-2 active:scale-98 transition duration-200 text-xs sm:text-sm"
          >
            <CheckCircle2 className="w-4 h-4 text-amber-200" />
            <span>{isProcessing ? '...' : t('seller.completePayment')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
