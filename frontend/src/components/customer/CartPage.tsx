import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  ArrowRight,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Ticket,
  Coins,
  ShieldCheck,
  Check,
  Sparkles
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ConfirmModal } from '../common/ConfirmModal';
import { CartItem } from '../../types';

export const CartPage: React.FC = () => {
  const { t } = useTranslation();
  const {
    cart,
    cartSubtotal,
    cartTax,
    cartDeliveryFee,
    cartTotal,
    cartDiscount,
    voucherDiscountAmount,
    pointsDiscountAmount,
    potentialPointsEarned,
    updateCartItemQty,
    removeFromCart,
    clearCart,
    currentUser,
    vouchers,
    appliedVoucher,
    applyVoucher,
    removeVoucher,
    pointsToUse,
    setPointsToUse,
    goToCheckout,
    setCustomerView,
    formatCurrency,
    showNotification,
    getLocalizedText
  } = useStore();

  const [voucherInput, setVoucherInput] = useState<string>('');
  const [usePoints, setUsePoints] = useState<boolean>(pointsToUse > 0);
  const [isClearCartConfirmOpen, setIsClearCartConfirmOpen] = useState<boolean>(false);
  const [itemToRemove, setItemToRemove] = useState<CartItem | null>(null);

  const FREE_SHIPPING_THRESHOLD = 200000;
  const remainingForFreeShip = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);
  const freeShipProgress = Math.min(100, Math.round((cartSubtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const handleApplyVoucher = (code: string) => {
    const res = applyVoucher(code);
    if (!res.success) {
      showNotification(res.message, 'warning');
    } else {
      setVoucherInput('');
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-6 animate-in fade-in duration-300">
        <div className="w-16 h-16 rounded-2xl bg-stone-100 border border-stone-200 flex items-center justify-center mx-auto text-stone-400">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-2xl font-black text-stone-900 tracking-tight">
            {t('customer.emptyCart')}
          </h2>
          <p className="text-xs sm:text-sm text-stone-500 max-w-md mx-auto leading-relaxed">
            {t('customer.emptyCartSub')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCustomerView('menu')}
          className="cursor-pointer inline-flex items-center gap-2 bg-[#D9383A] hover:bg-[#c42f31] text-white font-bold px-6 py-3 rounded-xl text-xs sm:text-sm shadow-xs transition active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('checkoutPage.backToMenu')}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
      {/* Top Header & Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200/90 pb-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setCustomerView('menu')}
            className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-bold text-stone-600 hover:text-stone-900 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t('productPage.backToMenu')}</span>
          </button>
          <span className="text-stone-300">|</span>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-black text-stone-900 tracking-tight">
              {t('customer.cartTitle')}
            </h1>
            <span className="text-xs font-mono font-bold bg-stone-100 px-2.5 py-0.5 rounded-full border border-stone-200 text-stone-600">
              {cart.reduce((s, i) => s + i.quantity, 0)} món
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsClearCartConfirmOpen(true)}
          className="cursor-pointer self-start sm:self-auto text-xs font-bold text-stone-400 hover:text-red-600 flex items-center gap-1.5 transition"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Xóa toàn bộ giỏ hàng</span>
        </button>
      </div>

      {/* Free Shipping Progress Indicator */}
      <div className="p-4 bg-white rounded-2xl border border-stone-200/80 shadow-2xs space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-extrabold text-stone-800">
            {remainingForFreeShip === 0 ? (
              <span className="text-emerald-700 font-black">
                Đơn hàng của bạn đã đủ điều kiện MIỄN PHÍ GIAO HÀNG (0 đ)!
              </span>
            ) : (
              <span>
                Mua thêm{' '}
                <strong className="text-[#D9383A] font-black">
                  {formatCurrency(remainingForFreeShip)}
                </strong>{' '}
                để được Miễn phí giao hàng (đơn từ 200.000 đ)
              </span>
            )}
          </span>
          <span className="text-[11px] font-mono text-stone-500 font-bold">
            {freeShipProgress}%
          </span>
        </div>
        <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden border border-stone-200/60">
          <div
            className={`h-full transition-all duration-500 ${
              remainingForFreeShip === 0 ? 'bg-emerald-500' : 'bg-[#D9383A]'
            }`}
            style={{ width: `${freeShipProgress}%` }}
          />
        </div>
      </div>

      {/* Main Grid: Items List vs Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Items List (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white rounded-2xl border border-stone-200/80 shadow-2xs divide-y divide-stone-100 overflow-hidden">
            {cart.map((item) => (
              <div
                key={item.cartItemId}
                className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-stone-50/40 transition"
              >
                {/* Thumbnail & Basic Info */}
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <img
                    src={item.product.imageUrl}
                    alt={getLocalizedText(item.product.name)}
                    className="w-20 h-20 rounded-xl object-cover border border-stone-200/80 shrink-0 shadow-2xs"
                  />

                  <div className="space-y-1 min-w-0 flex-1">
                    <h3 className="font-extrabold text-sm sm:text-base text-stone-900 truncate">
                      {getLocalizedText(item.product.name)}
                    </h3>

                    {/* Customization Details Chips */}
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {item.customization.spiceLevel && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-red-50 text-[#D9383A] border border-red-200">
                          {item.customization.spiceLevel === 'extraHot'
                            ? 'Siêu cay (+5k)'
                            : item.customization.spiceLevel === 'hot'
                            ? 'Cay giòn'
                            : 'Không cay'}
                        </span>
                      )}
                      {item.customization.drink && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 border border-stone-200">
                          {item.customization.drink === 'peachTea'
                            ? 'Trà đào (+5k)'
                            : item.customization.drink === 'sprite'
                            ? 'Sprite'
                            : 'Coca-Cola'}
                        </span>
                      )}
                      {item.customization.side && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 border border-stone-200">
                          {item.customization.side === 'pie'
                            ? 'Bánh Pie (+15k)'
                            : item.customization.side === 'rice'
                            ? 'Cơm trắng'
                            : 'Khoai tây'}
                        </span>
                      )}
                      {item.customization.customerNote && (
                        <span className="text-[10px] italic text-stone-500 block w-full mt-0.5 truncate">
                          Ghi chú: {item.customization.customerNote}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Pricing, Stepper & Remove */}
                <div className="flex items-center justify-between sm:justify-end gap-5 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-stone-100">
                  <div className="text-left sm:text-right">
                    <div className="text-sm sm:text-base font-black text-[#D9383A]">
                      {formatCurrency(item.totalPrice)}
                    </div>
                    {item.quantity > 1 && (
                      <div className="text-[11px] text-stone-400 font-mono">
                        {formatCurrency(item.unitPrice)} / món
                      </div>
                    )}
                  </div>

                  {/* Quantity Stepper */}
                  <div className="flex items-center gap-1.5 bg-stone-100 p-1 rounded-xl border border-stone-200">
                    <button
                      type="button"
                      onClick={() => updateCartItemQty(item.cartItemId, -1)}
                      className="cursor-pointer w-7 h-7 rounded-lg bg-white hover:bg-stone-200 text-stone-700 flex items-center justify-center font-bold text-xs shadow-2xs active:scale-95 transition"
                      title="Giảm số lượng"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-6 text-center font-black text-xs font-mono">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartItemQty(item.cartItemId, 1)}
                      className="cursor-pointer w-7 h-7 rounded-lg bg-white hover:bg-stone-200 text-stone-700 flex items-center justify-center font-bold text-xs shadow-2xs active:scale-95 transition"
                      title="Tăng số lượng"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Delete Button */}
                  <button
                    type="button"
                    onClick={() => setItemToRemove(item)}
                    className="cursor-pointer p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                    title="Xóa món khỏi giỏ"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center pt-2">
            <button
              type="button"
              onClick={() => setCustomerView('menu')}
              className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-bold text-[#D9383A] hover:underline"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tiếp tục thêm món khác từ thực đơn</span>
            </button>
          </div>
        </div>

        {/* Right: Summary & Order CTA (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          {/* Promo Voucher Input Card */}
          <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-black text-xs text-stone-900 uppercase tracking-wider flex items-center gap-1.5">
                <Ticket className="w-4 h-4 text-[#D9383A]" />
                {t('voucher.title')}
              </span>
              {appliedVoucher && (
                <button
                  type="button"
                  onClick={removeVoucher}
                  className="cursor-pointer text-[10px] text-red-600 hover:underline font-bold"
                >
                  {t('voucher.remove')}
                </button>
              )}
            </div>

            {appliedVoucher ? (
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-between text-xs">
                <div>
                  <div className="font-extrabold text-emerald-800">
                    {appliedVoucher.code} ({getLocalizedText(appliedVoucher.title)})
                  </div>
                  <div className="text-[10px] text-emerald-700">
                    Giảm -{formatCurrency(voucherDiscountAmount)}
                  </div>
                </div>
                <Check className="w-4 h-4 text-emerald-700" />
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={voucherInput}
                  onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                  placeholder="Nhập mã voucher (VD: WELCOME20)..."
                  className="flex-1 px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono font-bold uppercase focus:border-[#D9383A] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleApplyVoucher(voucherInput)}
                  className="cursor-pointer bg-stone-900 hover:bg-[#D9383A] text-white px-4 py-2 rounded-xl text-xs font-bold transition shadow-2xs"
                >
                  {t('voucher.apply')}
                </button>
              </div>
            )}
          </div>

          {/* Points Redemption Card */}
          {currentUser && currentUser.points > 0 && (
            <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-black text-xs text-stone-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Coins className="w-4 h-4 text-amber-600" />
                  {t('points.title')}
                </span>
                <span className="text-xs font-mono font-black text-[#D9383A] bg-red-50 px-2 py-0.5 rounded-lg border border-red-200">
                  {currentUser.points.toLocaleString()} pts
                </span>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-stone-800 font-semibold">
                  <input
                    type="checkbox"
                    checked={usePoints}
                    onChange={(e) => {
                      setUsePoints(e.target.checked);
                      if (!e.target.checked) setPointsToUse(0);
                    }}
                    className="w-4 h-4 text-[#D9383A] rounded border-stone-300 focus:ring-red-400"
                  />
                  <span>{t('points.usePointsCheckbox')}</span>
                </label>

                {usePoints && (
                  <div className="flex gap-2 pt-1 animate-in fade-in">
                    <button
                      type="button"
                      onClick={() => setPointsToUse(Math.min(currentUser.points, 5000))}
                      className="cursor-pointer flex-1 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold rounded-lg transition"
                    >
                      5.000 pts
                    </button>
                    <button
                      type="button"
                      onClick={() => setPointsToUse(Math.min(currentUser.points, 10000))}
                      className="cursor-pointer flex-1 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold rounded-lg transition"
                    >
                      10.000 pts
                    </button>
                    <button
                      type="button"
                      onClick={() => setPointsToUse(Math.min(currentUser.points, cartSubtotal))}
                      className="cursor-pointer flex-1 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold rounded-lg transition"
                    >
                      Tối đa
                    </button>
                  </div>
                )}

                {usePoints && pointsToUse > 0 && (
                  <div className="flex justify-between items-center text-[11px] text-green-700 font-bold bg-green-50 px-2.5 py-1.5 rounded-xl border border-green-200">
                    <span>Quy đổi giảm trừ:</span>
                    <span className="font-mono text-xs">-{formatCurrency(pointsToUse)}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Cart Pricing Breakdown & Proceed to Checkout */}
          <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
            <h3 className="font-black text-xs text-stone-900 uppercase tracking-wider border-b border-stone-100 pb-2">
              {t('customer.orderSummary')}
            </h3>

            <div className="space-y-2.5 text-xs text-stone-600">
              <div className="flex justify-between">
                <span>{t('customer.subtotal')}</span>
                <span className="font-bold text-stone-900 font-mono">{formatCurrency(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>{t('customer.deliveryFee')}</span>
                <span className="font-bold text-stone-900 font-mono">
                  {cartDeliveryFee === 0 ? (
                    <span className="text-emerald-700 font-black">{t('customer.freeDelivery')}</span>
                  ) : (
                    formatCurrency(cartDeliveryFee)
                  )}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Thuế VAT (8%)</span>
                <span className="font-bold text-stone-900 font-mono">{formatCurrency(cartTax)}</span>
              </div>

              {voucherDiscountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>{t('voucher.discountAmount')}</span>
                  <span className="font-mono">-{formatCurrency(voucherDiscountAmount)}</span>
                </div>
              )}

              {usePoints && pointsDiscountAmount > 0 && (
                <div className="flex justify-between text-amber-700 font-bold">
                  <span>{t('points.pointsDiscount')} ({pointsToUse} pts)</span>
                  <span className="font-mono">-{formatCurrency(pointsDiscountAmount)}</span>
                </div>
              )}

              <div className="pt-3 border-t border-stone-200 flex justify-between items-baseline">
                <span className="text-sm font-extrabold text-stone-900">
                  {t('customer.total')}
                </span>
                <span className="text-2xl font-black text-[#D9383A] tracking-tight font-mono">
                  {formatCurrency(cartTotal)}
                </span>
              </div>
            </div>

            {/* Loyalty points gift celebration */}
            <div className="bg-amber-50/80 border border-amber-200/80 p-3 rounded-xl flex items-center justify-between text-xs text-amber-950">
              <span className="font-medium">Tích điểm thưởng đơn này:</span>
              <span className="font-black font-mono text-[#D9383A]">
                +{potentialPointsEarned.toLocaleString()} pts (5%)
              </span>
            </div>

            <button
              type="button"
              onClick={goToCheckout}
              className="cursor-pointer w-full py-4 px-6 bg-[#D9383A] hover:bg-[#c42f31] text-white font-black rounded-xl text-xs sm:text-sm tracking-wide shadow-sm transition active:scale-98 flex items-center justify-center gap-2"
            >
              <span>Tiến hành đặt hàng ({formatCurrency(cartTotal)})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Modal: Clear Entire Cart */}
      <ConfirmModal
        isOpen={isClearCartConfirmOpen}
        title="Xác nhận xóa giỏ hàng"
        variant="danger"
        confirmText="Xóa tất cả món"
        cancelText="Giữ lại"
        message={
          <div className="space-y-1">
            <p>Bạn có chắc chắn muốn xóa toàn bộ món ăn trong giỏ hàng không?</p>
            <p className="text-[11px] text-stone-500">
              Giỏ hàng sẽ được làm trống và các mã voucher đã chọn sẽ được gỡ bỏ.
            </p>
          </div>
        }
        onConfirm={() => {
          clearCart();
          setIsClearCartConfirmOpen(false);
        }}
        onCancel={() => setIsClearCartConfirmOpen(false)}
      />

      {/* Confirmation Modal: Remove Single Cart Item */}
      <ConfirmModal
        isOpen={!!itemToRemove}
        title="Xác nhận xóa món"
        variant="danger"
        confirmText="Xóa món này"
        cancelText="Giữ lại"
        message={
          itemToRemove ? (
            <div className="space-y-1">
              <p>
                Bạn có chắc chắn muốn bỏ món <strong className="text-stone-900">{getLocalizedText(itemToRemove.product.name)}</strong> ({itemToRemove.quantity} phần) khỏi giỏ hàng?
              </p>
            </div>
          ) : ''
        }
        onConfirm={() => {
          if (itemToRemove) {
            removeFromCart(itemToRemove.cartItemId);
            setItemToRemove(null);
          }
        }}
        onCancel={() => setItemToRemove(null)}
      />
    </div>
  );
};
