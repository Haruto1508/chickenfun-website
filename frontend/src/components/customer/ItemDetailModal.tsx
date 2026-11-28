import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { X, Coffee, UtensilsCrossed, Plus, Minus, ShoppingBag } from 'lucide-react';
import { Product, CartCustomization } from '../../types';
import { useStore } from '../../context/StoreContext';

interface ItemDetailModalProps {
  product: Product | null;
  onClose: () => void;
}

export const ItemDetailModal: React.FC<ItemDetailModalProps> = ({ product, onClose }) => {
  const { t } = useTranslation();
  const { addToCart, getLocalizedText, formatCurrency } = useStore();

  const [quantity, setQuantity] = useState<number>(1);
  const [spiceLevel, setSpiceLevel] = useState<string>('regular');
  const [drink, setDrink] = useState<string>('coke');
  const [side, setSide] = useState<string>('fries');
  const [customerNote, setCustomerNote] = useState<string>('');

  if (!product) return null;

  // Extra price calculation
  let extraPrice = 0;
  if (spiceLevel === 'extraHot') extraPrice += 5000;
  if (drink === 'peachTea') extraPrice += 5000;
  if (side === 'pie') extraPrice += 15000;

  const currentUnitPrice = product.price + extraPrice;
  const totalPrice = currentUnitPrice * quantity;

  const handleConfirm = () => {
    const customization: CartCustomization = {
      spiceLevel,
      drink,
      side,
      customerNote: customerNote.trim() || undefined
    };
    addToCart(product, quantity, customization);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg rounded-[2.25rem] shadow-[0_20px_60px_rgba(0,0,0,0.18)] overflow-hidden border border-[#EFE9DE] flex flex-col max-h-[90vh]">
        {/* Modal Header Image */}
        <div className="relative h-52 bg-[#F5F1E9] flex-shrink-0">
          <img
            src={product.imageUrl}
            alt={getLocalizedText(product.name)}
            className="w-full h-full object-cover"
          />
          <button
            onClick={onClose}
            className="cursor-pointer absolute top-4 right-4 bg-black/40 hover:bg-black/60 text-white p-2 rounded-full backdrop-blur-md transition duration-200"
          >
            <X className="w-4 h-4" />
          </button>
          {product.isCombo && (
            <div className="absolute bottom-4 left-4 flex items-center gap-2">
              <span className="bg-[#D9383A] text-white text-xs font-black px-3 py-1 rounded-full uppercase shadow-md">
                Combo
              </span>
            </div>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          <div>
            <h2 className="text-xl font-black text-[#1F1D1A] leading-tight">
              {getLocalizedText(product.name)}
            </h2>
            <p className="text-xs text-[#736B63] mt-1.5 leading-relaxed">
              {getLocalizedText(product.description)}
            </p>
          </div>

          {/* Spice Level Option */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#1F1D1A] uppercase tracking-wide block">
              {t('customizer.spiceTitle')}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                { id: 'regular', label: t('customizer.spiceRegular') },
                { id: 'hot', label: t('customizer.spiceHot') },
                { id: 'extraHot', label: t('customizer.spiceExtraHot') }
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSpiceLevel(opt.id)}
                  className={`cursor-pointer p-3 rounded-2xl border text-xs font-bold text-left transition duration-200 ${
                    spiceLevel === opt.id
                      ? 'border-[#D9383A] bg-[#FFF1F0] text-[#D9383A] shadow-2xs'
                      : 'border-[#EFE9DE] hover:bg-[#FAF7F2] text-[#736B63]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Drink Option */}
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-bold text-[#1F1D1A] uppercase tracking-wide">
              <Coffee className="w-3.5 h-3.5 text-[#2563EB]" />
              {t('customizer.drinkTitle')}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                { id: 'coke', label: t('customizer.drinkCoke') },
                { id: 'sprite', label: t('customizer.drinkSprite') },
                { id: 'peachTea', label: t('customizer.drinkPeachTea') }
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDrink(opt.id)}
                  className={`cursor-pointer p-3 rounded-2xl border text-xs font-bold text-left transition duration-200 ${
                    drink === opt.id
                      ? 'border-[#D9383A] bg-[#FFF1F0] text-[#D9383A] shadow-2xs'
                      : 'border-[#EFE9DE] hover:bg-[#FAF7F2] text-[#736B63]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Side Option */}
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-bold text-[#1F1D1A] uppercase tracking-wide">
              <UtensilsCrossed className="w-3.5 h-3.5 text-[#EAA023]" />
              {t('customizer.sideTitle')}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                { id: 'fries', label: t('customizer.sideFries') },
                { id: 'rice', label: t('customizer.sideRice') },
                { id: 'pie', label: t('customizer.sidePie') }
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSide(opt.id)}
                  className={`cursor-pointer p-3 rounded-2xl border text-xs font-bold text-left transition duration-200 ${
                    side === opt.id
                      ? 'border-[#D9383A] bg-[#FFF1F0] text-[#D9383A] shadow-2xs'
                      : 'border-[#EFE9DE] hover:bg-[#FAF7F2] text-[#736B63]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Special Customer Request Note */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#1F1D1A] uppercase tracking-wide">
              {t('customizer.customerRequest')}
            </label>
            <textarea
              rows={2}
              value={customerNote}
              onChange={(e) => setCustomerNote(e.target.value)}
              placeholder={t('customizer.customerRequestPlaceholder')}
              className="w-full p-3 text-xs border border-[#EFE9DE] rounded-2xl focus:border-[#D9383A] focus:outline-none bg-[#FAF7F2]"
            />
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 px-6 bg-[#FAF7F2] border-t border-[#EFE9DE] flex items-center justify-between gap-4">
          {/* Quantity Controls */}
          <div className="flex items-center gap-2 bg-white border border-[#EFE9DE] rounded-2xl p-1 shadow-2xs">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="cursor-pointer p-2 hover:bg-[#FAF7F2] rounded-xl text-[#736B63] transition"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="font-black text-sm w-6 text-center">{quantity}</span>
            <button
              onClick={() => setQuantity((q) => q + 1)}
              className="cursor-pointer p-2 hover:bg-[#FAF7F2] rounded-xl text-[#736B63] transition"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Confirm Button */}
          <button
            onClick={handleConfirm}
            className="cursor-pointer flex-1 bg-[#D9383A] hover:bg-[#C52B2D] text-white font-black py-3.5 px-5 rounded-2xl shadow-[0_6px_20px_rgba(217,56,58,0.3)] flex items-center justify-between active:scale-98 transition duration-200"
          >
            <span className="flex items-center gap-2 text-xs sm:text-sm">
              <ShoppingBag className="w-4 h-4" />
              {t('customizer.confirmAdd')}
            </span>
            <span className="text-sm sm:text-base font-extrabold text-[#FEE685]">
              {formatCurrency(totalPrice)}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
