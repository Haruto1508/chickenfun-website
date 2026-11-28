import React from 'react';
import { useTranslation } from 'react-i18next';
import { Printer, X } from 'lucide-react';
import { Order } from '../../types';
import { useStore } from '../../context/StoreContext';

interface ReceiptModalProps {
  order: Order;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ order, onClose }) => {
  const { t } = useTranslation();
  const { formatCurrency, getLocalizedText } = useStore();

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-sm rounded-[2rem] shadow-[0_25px_60px_rgba(0,0,0,0.2)] overflow-hidden border border-[#EFE9DE] flex flex-col max-h-[90vh]">
        {/* Top Action Bar */}
        <div className="p-4 px-5 bg-[#FAF7F2] border-b border-[#EFE9DE] flex items-center justify-between">
          <span className="text-xs font-black uppercase tracking-wider text-[#1F1D1A]">
            {t('receipt.receiptTitle')}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="cursor-pointer bg-white text-[#D9383A] p-2 rounded-xl border border-[#EFE9DE] hover:bg-[#FFF1F0] transition shadow-2xs"
              title={t('seller.printReceipt')}
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="cursor-pointer text-[#736B63] p-1.5 hover:bg-gray-100 rounded-lg transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Thermal Receipt Paper Layout */}
        <div
          id="printable-receipt"
          className="p-6 bg-white overflow-y-auto space-y-4 font-mono text-xs text-stone-800 leading-tight"
        >
          {/* Logo & Store Header */}
          <div className="text-center space-y-1 pb-3 border-b border-dashed border-stone-300">
            <div className="text-base font-black tracking-widest text-[#D9383A] uppercase">
              CHICKENFUN RESTAURANT
            </div>
            <div className="font-bold text-[11px]">{t('receipt.header')}</div>
            <div className="text-[10px] text-stone-600">{t('receipt.branch')}</div>
            <div className="text-[9px] text-stone-500">{t('receipt.address')}</div>
            <div className="text-[9px] text-stone-500">{t('receipt.tel')}</div>
          </div>

          {/* Receipt Info */}
          <div className="space-y-1 text-[11px] pb-2 border-b border-dashed border-stone-300">
            <div className="flex justify-between items-center bg-stone-100 p-1.5 rounded-lg border border-stone-200">
              <span className="font-bold">{t('receipt.orderNo')}:</span>
              <span className="font-mono font-black text-xs text-[#D9383A]">{order.orderNumber}</span>
            </div>
            <div className="flex justify-between pt-1">
              <span>{t('receipt.date')}:</span>
              <span>{new Date(order.createdAt).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>{t('receipt.cashier')}:</span>
              <span>{order.cashierName || 'Online'}</span>
            </div>
            <div className="flex justify-between">
              <span>{t('receipt.customer')}:</span>
              <span>{order.customerName}</span>
            </div>
            <div className="flex justify-between">
              <span>{t('receipt.type')}:</span>
              <span className="font-bold">{t(`orderType.${order.orderType}`)}</span>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="space-y-2 py-1 border-b border-dashed border-stone-300">
            <div className="grid grid-cols-12 text-[10px] font-bold uppercase text-stone-500 pb-1">
              <span className="col-span-6">{t('receipt.item')}</span>
              <span className="col-span-2 text-center">{t('receipt.qty')}</span>
              <span className="col-span-4 text-right">{t('receipt.amount')}</span>
            </div>

            {order.items.map((item) => (
              <div key={item.id} className="text-[11px] space-y-0.5">
                <div className="grid grid-cols-12">
                  <span className="col-span-6 font-semibold truncate">
                    {getLocalizedText(item.productName)}
                  </span>
                  <span className="col-span-2 text-center">{item.quantity}</span>
                  <span className="col-span-4 text-right font-bold">
                    {formatCurrency(item.totalPrice)}
                  </span>
                </div>
                {item.customizationNote && (
                  <div className="text-[9px] text-stone-500 italic pl-1">
                    ↳ {item.customizationNote}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Totals & Discounts */}
          <div className="space-y-1 text-[11px] pb-3 border-b border-dashed border-stone-300">
            <div className="flex justify-between">
              <span>{t('receipt.subtotal')}:</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>{t('receipt.tax')}:</span>
              <span>{formatCurrency(order.tax)}</span>
            </div>
            {order.deliveryFee > 0 && (
              <div className="flex justify-between">
                <span>{t('customer.deliveryFee')}:</span>
                <span>{formatCurrency(order.deliveryFee)}</span>
              </div>
            )}
            {order.voucherDiscount > 0 && (
              <div className="flex justify-between text-stone-700 font-bold">
                <span>{t('receipt.voucherDiscount')} ({order.voucherCode}):</span>
                <span>-{formatCurrency(order.voucherDiscount)}</span>
              </div>
            )}
            {order.pointsDiscount > 0 && (
              <div className="flex justify-between text-stone-700 font-bold">
                <span>{t('receipt.pointsUsed')} ({order.pointsUsed.toLocaleString()} pts):</span>
                <span>-{formatCurrency(order.pointsDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-black pt-1.5 border-t border-stone-300">
              <span>{t('receipt.total')}:</span>
              <span className="text-[#D9383A]">{formatCurrency(order.totalAmount)}</span>
            </div>
            {order.pointsEarned > 0 && (
              <div className="flex justify-between text-stone-700 text-[10px] font-bold pt-0.5">
                <span>⭐ {t('receipt.pointsEarned')}:</span>
                <span>+{order.pointsEarned.toLocaleString()} pts</span>
              </div>
            )}
            <div className="flex justify-between text-[10px] text-stone-600 pt-1">
              <span>{t('receipt.paymentMethod')}:</span>
              <span>{t(`paymentMethod.${order.paymentMethod}`)}</span>
            </div>
          </div>

          {/* Barcode & Footer Thank You */}
          <div className="text-center space-y-2 pt-1">
            <div className="h-7 bg-stone-800 text-white flex items-center justify-center tracking-widest text-[9px] font-mono">
              ||| ||||| || |||| ||| |||||||
            </div>
            <div className="font-bold text-[11px] text-[#D9383A]">
              {t('receipt.thankYou')}
            </div>
            <div className="text-[9px] text-stone-400">{t('receipt.wifi')}</div>
          </div>
        </div>

        {/* Modal Bottom Close Button */}
        <div className="p-4 bg-[#FAF7F2] border-t border-[#EFE9DE]">
          <button
            onClick={onClose}
            className="cursor-pointer w-full py-2.5 bg-white border border-[#EFE9DE] hover:bg-stone-50 text-stone-800 rounded-xl text-xs font-bold transition shadow-2xs"
          >
            {t('seller.newOrder')}
          </button>
        </div>
      </div>
    </div>
  );
};
