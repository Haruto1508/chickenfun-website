import React from 'react';
import { useTranslation } from 'react-i18next';
import { Utensils, ShoppingBag, Package, User as UserIcon } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export const MobileBottomNav: React.FC = () => {
  const { t } = useTranslation();
  const {
    customerView,
    setCustomerView,
    setRole,
    cartItemCount,
    goToHome,
    goToCart,
    goToProfile,
    goToOrderHistory,
    goToLogin,
    currentUser,
    profileInitialTab
  } = useStore();

  const isMenu = customerView === 'menu' || customerView === 'product_detail';
  const isCart = customerView === 'cart' || customerView === 'checkout';
  const isOrders = customerView === 'order_history' || customerView === 'order_success';
  const isProfile = customerView === 'profile';
  const isAuth = customerView === 'login' || customerView === 'register';

  // On product detail page, we yield the bottom area to the dedicated product action bar
  if (customerView === 'product_detail') {
    return null;
  }

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200/90 py-1.5 px-3 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
    >
      <div className="max-w-md mx-auto grid grid-cols-4 items-center gap-1">
        {/* 1. Menu Tab */}
        <button
          type="button"
          onClick={goToHome}
          className={`cursor-pointer flex flex-col items-center justify-center py-1 rounded-xl transition ${
            isMenu
              ? 'text-[#D9383A] font-black'
              : 'text-stone-500 hover:text-stone-800 font-medium'
          }`}
        >
          <Utensils className={`w-5 h-5 transition-transform ${isMenu ? 'scale-110' : ''}`} />
          <span className="text-[10px] tracking-tight mt-0.5">{t('nav.menu')}</span>
        </button>

        {/* 2. Cart Tab with Badge */}
        <button
          type="button"
          onClick={goToCart}
          className={`cursor-pointer relative flex flex-col items-center justify-center py-1 rounded-xl transition ${
            isCart
              ? 'text-[#D9383A] font-black'
              : 'text-stone-500 hover:text-stone-800 font-medium'
          }`}
        >
          <div className="relative">
            <ShoppingBag className={`w-5 h-5 transition-transform ${isCart ? 'scale-110' : ''}`} />
            {cartItemCount > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-[#D9383A] text-white text-[9px] font-mono font-black rounded-full h-4 min-w-4 px-1 flex items-center justify-center shadow-xs">
                {cartItemCount > 99 ? '99+' : cartItemCount}
              </span>
            )}
          </div>
          <span className="text-[10px] tracking-tight mt-0.5">{t('nav.cart')}</span>
        </button>

        {/* 3. Orders Tab */}
        <button
          type="button"
          onClick={goToOrderHistory}
          className={`cursor-pointer flex flex-col items-center justify-center py-1 rounded-xl transition ${
            isOrders
              ? 'text-[#D9383A] font-black'
              : 'text-stone-500 hover:text-stone-800 font-medium'
          }`}
        >
          <Package className={`w-5 h-5 transition-transform ${isOrders ? 'scale-110' : ''}`} />
          <span className="text-[10px] tracking-tight mt-0.5">{t('nav.orders')}</span>
        </button>

        {/* 4. Profile / Auth Tab */}
        <button
          type="button"
          onClick={() => {
            if (currentUser) {
              goToProfile('addresses');
            } else {
              goToLogin();
            }
          }}
          className={`cursor-pointer flex flex-col items-center justify-center py-1 rounded-xl transition ${
            isProfile || isAuth
              ? 'text-[#D9383A] font-black'
              : 'text-stone-500 hover:text-stone-800 font-medium'
          }`}
        >
          {currentUser ? (
            <img
              src={currentUser.avatarUrl}
              alt={currentUser.name}
              className={`w-5 h-5 rounded-full object-cover border ${
                isProfile ? 'border-[#D9383A] ring-2 ring-red-100' : 'border-stone-300'
              }`}
            />
          ) : (
            <UserIcon className="w-5 h-5" />
          )}
          <span className="text-[10px] tracking-tight mt-0.5">
            {currentUser ? t('nav.profile') : t('nav.loginShort')}
          </span>
        </button>
      </div>
    </nav>
  );
};
