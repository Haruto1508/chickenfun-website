import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  Check,
  ShoppingBag,
  Plus,
  Minus
} from 'lucide-react';
import { Product, CartCustomization } from '../../types';
import { useStore } from '../../context/StoreContext';

interface ProductDetailPageProps {
  product: Product;
  onBack: () => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ product, onBack }) => {
  const { t } = useTranslation();
  const {
    addToCart,
    goToCheckout,
    getLocalizedText,
    formatCurrency,
    showNotification
  } = useStore();

  const [quantity, setQuantity] = useState<number>(1);
  const [spiceLevel, setSpiceLevel] = useState<string>(product.isSpicy ? 'hot' : 'regular');
  const [drink, setDrink] = useState<string>('coke');
  const [side, setSide] = useState<string>('fries');
  const [customerNote, setCustomerNote] = useState<string>('');

  // Price calculation
  let extraPrice = 0;
  if (spiceLevel === 'extraHot') extraPrice += 5000;
  if (drink === 'peachTea') extraPrice += 5000;
  if (side === 'pie') extraPrice += 15000;

  const unitPrice = product.price + extraPrice;
  const totalPrice = unitPrice * quantity;

  const handleAddToCart = () => {
    const customization: CartCustomization = {
      spiceLevel,
      drink,
      side,
      customerNote: customerNote.trim() || undefined
    };
    addToCart(product, quantity, customization);
  };

  const handleOrderNow = () => {
    handleAddToCart();
    goToCheckout();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-28 sm:pb-8 space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* Top Breadcrumb & Back Row */}
      <div className="flex items-center justify-between border-b border-stone-200/80 pb-4">
        <button
          type="button"
          onClick={onBack}
          className="cursor-pointer inline-flex items-center gap-2 text-xs font-bold text-stone-600 hover:text-stone-900 bg-stone-100 hover:bg-stone-200/70 px-3.5 py-2 rounded-xl transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('productPage.backToMenu')}</span>
        </button>
      </div>

      {/* Main Product Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Col: High-Res Image & Assurances */}
        <div className="lg:col-span-6 space-y-6">
          <div className="relative rounded-2xl overflow-hidden bg-stone-100 border border-stone-200 shadow-sm">
            <img
              src={product.imageUrl}
              alt={getLocalizedText(product.name)}
              className="w-full h-[280px] sm:h-[400px] lg:h-[440px] object-cover"
            />

            {/* Clean badges without Emojis */}
            <div className="absolute top-3 left-3 flex flex-wrap gap-2">
              {product.isCombo && (
                <span className="bg-stone-900/90 text-white text-[10px] font-bold px-2.5 py-1 rounded-md tracking-wider uppercase backdrop-blur-xs">
                  {t('customer.comboLabel')}
                </span>
              )}
              {product.isSpicy && (
                <span className="bg-[#D9383A]/95 text-white text-[10px] font-bold px-2.5 py-1 rounded-md tracking-wider uppercase backdrop-blur-xs">
                  {t('customer.spicyLabel')}
                </span>
              )}
            </div>

            {product.calories && (
              <span className="absolute bottom-3 right-3 bg-stone-900/80 text-white text-[10px] font-mono px-2.5 py-1 rounded-md backdrop-blur-xs">
                {product.calories} {t('customer.calories')}
              </span>
            )}
          </div>

          {/* Quality Assurances with Architectural Lines */}
          <div className="grid grid-cols-3 gap-3 border-t border-b border-stone-200/80 py-4 text-center bg-stone-50/50 rounded-2xl">
            <div className="space-y-0.5">
              <div className="text-xs font-black text-stone-900 font-display">100% Gà Tươi</div>
              <div className="text-[11px] text-amber-800 font-semibold">Chuẩn VietGAP</div>
            </div>
            <div className="space-y-0.5 border-x border-stone-200">
              <div className="text-xs font-black text-stone-900 font-display">Chiên Theo Đơn</div>
              <div className="text-[11px] text-[#D9383A] font-semibold">Giòn nóng giòn tan</div>
            </div>
            <div className="space-y-0.5">
              <div className="text-xs font-black text-stone-900 font-display">Giao Tận Nơi</div>
              <div className="text-[11px] text-emerald-700 font-semibold">20 - 30 Phút</div>
            </div>
          </div>
        </div>

        {/* Right Col: Details & Flavor Customizer */}
        <div className="lg:col-span-6 space-y-6">
          {/* Header & Meta */}
          <div className="space-y-2 border-b border-stone-200/80 pb-5">
            <h1 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
              {getLocalizedText(product.name)}
            </h1>

            <div className="flex items-center gap-3 text-xs text-stone-500 pt-0.5">
              <span className="font-semibold text-stone-800">
                Đánh giá 4.9/5
              </span>
              <span>•</span>
              <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                {product.inStock ? t('customer.inStock') : t('customer.soldOut')}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed pt-2">
              {getLocalizedText(product.description)}
            </p>

            <div className="pt-3 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-black text-[#D9383A] tracking-tight">
                {formatCurrency(unitPrice)}
              </span>
              {extraPrice > 0 && (
                <span className="text-xs text-stone-400">
                  (Đã gồm phụ thu tùy chọn {formatCurrency(extraPrice)})
                </span>
              )}
            </div>
          </div>

          {/* Flavor Selection: Spice Level */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-800 uppercase tracking-wider block">
              {t('customizer.spiceTitle')}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setSpiceLevel('regular')}
                className={`cursor-pointer p-3 rounded-xl border text-left transition flex items-center justify-between ${
                  spiceLevel === 'regular'
                    ? 'border-[#D9383A] bg-red-50/40 text-stone-900 font-bold'
                    : 'border-stone-200 hover:border-stone-300 text-stone-600'
                }`}
              >
                <div>
                  <div className="text-xs">{t('customizer.spiceRegular')}</div>
                  <div className="text-[10px] text-stone-400">+0 đ</div>
                </div>
                {spiceLevel === 'regular' && <Check className="w-3.5 h-3.5 text-[#D9383A]" />}
              </button>

              <button
                type="button"
                onClick={() => setSpiceLevel('hot')}
                className={`cursor-pointer p-3 rounded-xl border text-left transition flex items-center justify-between ${
                  spiceLevel === 'hot'
                    ? 'border-[#D9383A] bg-red-50/40 text-stone-900 font-bold'
                    : 'border-stone-200 hover:border-stone-300 text-stone-600'
                }`}
              >
                <div>
                  <div className="text-xs">{t('customizer.spiceHot')}</div>
                  <div className="text-[10px] text-[#D9383A] font-semibold">Vị cay nồng</div>
                </div>
                {spiceLevel === 'hot' && <Check className="w-3.5 h-3.5 text-[#D9383A]" />}
              </button>

              <button
                type="button"
                onClick={() => setSpiceLevel('extraHot')}
                className={`cursor-pointer p-3 rounded-xl border text-left transition flex items-center justify-between ${
                  spiceLevel === 'extraHot'
                    ? 'border-[#D9383A] bg-red-50/40 text-stone-900 font-bold'
                    : 'border-stone-200 hover:border-stone-300 text-stone-600'
                }`}
              >
                <div>
                  <div className="text-xs">{t('customizer.spiceExtraHot')}</div>
                  <div className="text-[10px] text-stone-500 font-mono">+5.000 đ</div>
                </div>
                {spiceLevel === 'extraHot' && <Check className="w-3.5 h-3.5 text-[#D9383A]" />}
              </button>
            </div>
          </div>

          {/* Drink Selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-800 uppercase tracking-wider block">
              {t('customizer.drinkTitle')}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setDrink('coke')}
                className={`cursor-pointer p-3 rounded-xl border text-left transition flex items-center justify-between ${
                  drink === 'coke'
                    ? 'border-stone-900 bg-stone-50 text-stone-900 font-bold'
                    : 'border-stone-200 hover:border-stone-300 text-stone-600'
                }`}
              >
                <span className="text-xs">{t('customizer.drinkCoke')}</span>
                {drink === 'coke' && <Check className="w-3.5 h-3.5 text-stone-900" />}
              </button>

              <button
                type="button"
                onClick={() => setDrink('sprite')}
                className={`cursor-pointer p-3 rounded-xl border text-left transition flex items-center justify-between ${
                  drink === 'sprite'
                    ? 'border-stone-900 bg-stone-50 text-stone-900 font-bold'
                    : 'border-stone-200 hover:border-stone-300 text-stone-600'
                }`}
              >
                <span className="text-xs">{t('customizer.drinkSprite')}</span>
                {drink === 'sprite' && <Check className="w-3.5 h-3.5 text-stone-900" />}
              </button>

              <button
                type="button"
                onClick={() => setDrink('peachTea')}
                className={`cursor-pointer p-3 rounded-xl border text-left transition flex items-center justify-between ${
                  drink === 'peachTea'
                    ? 'border-stone-900 bg-stone-50 text-stone-900 font-bold'
                    : 'border-stone-200 hover:border-stone-300 text-stone-600'
                }`}
              >
                <div>
                  <span className="text-xs block">{t('customizer.drinkPeachTea')}</span>
                  <span className="text-[10px] text-stone-500 font-mono">+5.000 đ</span>
                </div>
                {drink === 'peachTea' && <Check className="w-3.5 h-3.5 text-stone-900" />}
              </button>
            </div>
          </div>

          {/* Side Selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-800 uppercase tracking-wider block">
              {t('customizer.sideTitle')}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setSide('fries')}
                className={`cursor-pointer p-3 rounded-xl border text-left transition flex items-center justify-between ${
                  side === 'fries'
                    ? 'border-stone-900 bg-stone-50 text-stone-900 font-bold'
                    : 'border-stone-200 hover:border-stone-300 text-stone-600'
                }`}
              >
                <span className="text-xs">{t('customizer.sideFries')}</span>
                {side === 'fries' && <Check className="w-3.5 h-3.5 text-stone-900" />}
              </button>

              <button
                type="button"
                onClick={() => setSide('rice')}
                className={`cursor-pointer p-3 rounded-xl border text-left transition flex items-center justify-between ${
                  side === 'rice'
                    ? 'border-stone-900 bg-stone-50 text-stone-900 font-bold'
                    : 'border-stone-200 hover:border-stone-300 text-stone-600'
                }`}
              >
                <span className="text-xs">{t('customizer.sideRice')}</span>
                {side === 'rice' && <Check className="w-3.5 h-3.5 text-stone-900" />}
              </button>

              <button
                type="button"
                onClick={() => setSide('pie')}
                className={`cursor-pointer p-3 rounded-xl border text-left transition flex items-center justify-between ${
                  side === 'pie'
                    ? 'border-stone-900 bg-stone-50 text-stone-900 font-bold'
                    : 'border-stone-200 hover:border-stone-300 text-stone-600'
                }`}
              >
                <div>
                  <span className="text-xs block">{t('customizer.sidePie')}</span>
                  <span className="text-[10px] text-stone-500 font-mono">+15.000 đ</span>
                </div>
                {side === 'pie' && <Check className="w-3.5 h-3.5 text-stone-900" />}
              </button>
            </div>
          </div>

          {/* Customer Special Note */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-800 uppercase tracking-wider block">
              {t('productPage.chefNotes')}
            </label>
            <textarea
              rows={2}
              value={customerNote}
              onChange={(e) => setCustomerNote(e.target.value)}
              placeholder={t('productPage.chefNotesPlaceholder')}
              className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:border-stone-400 focus:outline-none transition"
            />
          </div>

          {/* Quantity & Action Buttons */}
          <div className="pt-4 border-t border-stone-200/80 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-stone-700 uppercase tracking-wider">
                  {t('customizer.quantity')}:
                </span>
                <div className="flex items-center gap-2 bg-stone-100 p-1 rounded-xl border border-stone-200">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="cursor-pointer w-7 h-7 rounded-lg bg-white hover:bg-stone-200 text-stone-800 flex items-center justify-center font-bold transition active:scale-95 shadow-2xs"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-7 text-center font-bold text-stone-900 text-xs">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                    className="cursor-pointer w-7 h-7 rounded-lg bg-white hover:bg-stone-200 text-stone-800 flex items-center justify-center font-bold transition active:scale-95 shadow-2xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="text-right">
                <div className="text-[10px] text-stone-400 font-medium">Tổng tiền</div>
                <div className="text-xl sm:text-2xl font-black text-[#D9383A]">
                  {formatCurrency(totalPrice)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!product.inStock}
                className="cursor-pointer w-full py-3.5 px-5 bg-white border-2 border-stone-900 text-stone-900 hover:bg-stone-50 font-bold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 transition active:scale-98 disabled:opacity-50"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{t('customer.addToCart')}</span>
              </button>

              <button
                type="button"
                onClick={handleOrderNow}
                disabled={!product.inStock}
                className="cursor-pointer w-full py-3.5 px-5 bg-[#D9383A] hover:bg-[#c42f31] text-white font-black rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition active:scale-98 disabled:opacity-50"
              >
                <span>{t('productPage.orderNow')}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Mobile Ordering Bar */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200/90 p-3 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <span className="text-[10px] text-stone-400 font-bold uppercase leading-tight">
            {quantity} món • Tổng
          </span>
          <span className="text-base font-black text-[#D9383A] leading-tight">
            {formatCurrency(totalPrice)}
          </span>
        </div>

        <div className="flex items-center gap-2 flex-1 max-w-[220px]">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!product.inStock}
            className="cursor-pointer flex-1 py-2.5 px-3 bg-white border border-stone-800 text-stone-900 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 active:scale-95 transition disabled:opacity-50"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Thêm</span>
          </button>

          <button
            type="button"
            onClick={handleOrderNow}
            disabled={!product.inStock}
            className="cursor-pointer flex-1 py-2.5 px-3 bg-[#D9383A] text-white font-black rounded-xl text-xs flex items-center justify-center gap-1 shadow-sm active:scale-95 transition disabled:opacity-50"
          >
            <span>Đặt ngay</span>
          </button>
        </div>
      </div>
    </div>
  );
};
