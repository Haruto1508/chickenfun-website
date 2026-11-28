import React from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Star, Flame, Clock, Sparkles } from 'lucide-react';
import { Product } from '../../types';
import { useStore } from '../../context/StoreContext';

interface FoodCardProps {
  product: Product;
  onCustomize: (product: Product) => void;
}

export const FoodCard: React.FC<FoodCardProps> = ({ product, onCustomize }) => {
  const { t } = useTranslation();
  const { addToCart, getLocalizedText, formatCurrency } = useStore();

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!product.inStock) return;
    addToCart(product, 1);
  };

  return (
    <div
      onClick={() => product.inStock && onCustomize(product)}
      className={`group relative bg-white rounded-3xl border transition-all duration-300 flex flex-col overflow-hidden shadow-2xs hover:shadow-xl hover:shadow-stone-200/60 hover:-translate-y-1 ${
        product.inStock
          ? 'border-stone-200/80 hover:border-amber-300 cursor-pointer'
          : 'border-stone-200 opacity-60 cursor-not-allowed'
      }`}
    >
      {/* Product Image Container with Warm Vignette */}
      <div className="relative w-full h-48 sm:h-52 bg-stone-100 overflow-hidden">
        <img
          src={product.imageUrl}
          alt={getLocalizedText(product.name)}
          className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500 ease-out"
          loading="lazy"
        />

        {/* Warm Bottom Vignette for Contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-stone-900/65 via-transparent to-stone-900/10 pointer-events-none" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          {product.isCombo && (
            <span className="bg-amber-500/95 backdrop-blur-md text-stone-950 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-sm flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-stone-950" />
              <span>{t('customer.comboLabel')}</span>
            </span>
          )}
          {product.isSpicy && (
            <span className="bg-[#D9383A]/95 backdrop-blur-md text-white text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-sm flex items-center gap-1">
              <Flame className="w-3 h-3 text-amber-300" />
              <span>{t('customer.spicyLabel')}</span>
            </span>
          )}
        </div>

        {/* Bottom Left Rating Badge */}
        <div className="absolute bottom-2.5 left-3 flex items-center gap-1 text-[11px] font-bold text-amber-300 z-10 drop-shadow-sm">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          <span>4.9</span>
          <span className="text-stone-300 text-[10px] font-normal">• 120+ đã bán</span>
        </div>

        {/* Clean Calories Pill */}
        {product.calories && (
          <span className="absolute bottom-2.5 right-3 bg-stone-900/80 text-stone-200 text-[10px] font-mono px-2 py-0.5 rounded-full backdrop-blur-md border border-white/10 z-10">
            {product.calories} kcal
          </span>
        )}

        {/* Sold out overlay */}
        {!product.inStock && (
          <div className="absolute inset-0 bg-stone-900/75 backdrop-blur-xs flex items-center justify-center z-20">
            <span className="bg-stone-900 text-white font-black text-xs uppercase px-3.5 py-1.5 rounded-xl border border-stone-600 shadow-md">
              {t('customer.soldOut')}
            </span>
          </div>
        )}
      </div>

      {/* Product Details */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-1.5">
          {/* Subtle Cooking Tag */}
          <div className="flex items-center gap-1.5 text-[10px] font-extrabold text-stone-600 uppercase tracking-wide">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>Chiên Mới Trong Ngày</span>
          </div>

          <h3 className="font-extrabold text-stone-900 text-base leading-snug group-hover:text-[#D9383A] transition-colors line-clamp-1 font-display">
            {getLocalizedText(product.name)}
          </h3>

          <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
            {getLocalizedText(product.description)}
          </p>
        </div>

        {/* Price & Action Row with Hairline Separation */}
        <div className="pt-3 flex items-center justify-between border-t border-stone-100">
          <div>
            <span className="block text-[10px] font-bold text-stone-600 uppercase tracking-wider leading-none">
              Giá món
            </span>
            <span className="text-base sm:text-lg font-black text-[#D9383A] tracking-tight font-brand mt-0.5 inline-block">
              {formatCurrency(product.price)}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={!product.inStock}
              className="cursor-pointer bg-stone-900 hover:bg-[#D9383A] text-white px-3.5 py-2 rounded-xl font-black text-xs flex items-center gap-1.5 shadow-2xs hover:shadow-md hover:shadow-red-500/20 active:scale-95 transition-all"
              title="Thêm ngay vào giỏ"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('customer.addToCart')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
