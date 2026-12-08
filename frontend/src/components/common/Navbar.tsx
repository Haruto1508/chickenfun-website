import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ShoppingBag,
  Globe,
  Database,
  ChevronDown,
  Package,
  MapPin,
  Ticket,
  LogOut,
  Utensils,
  User as UserIcon,
  Check,
  ShieldCheck
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { LanguageCode } from '../../types';
import { normalizeRole } from '../../utils/rbac';

export const Navbar: React.FC = () => {
  const { t } = useTranslation();
  const {
    role,
    setRole,
    language,
    setLanguage,
    isMock,
    toggleMock,
    currentUser,
    setIsAuthModalOpen,
    cartItemCount,
    customerView,
    activeProduct,
    profileInitialTab,
    setCustomerView,
    goToHome,
    goToCheckout,
    goToCart,
    goToOrderHistory,
    goToProfile,
    goToAddresses,
    goToVouchers,
    goToLogin,
    goToRegister,
    logout,
    orders,
    activeOrder,
    setActiveOrder
  } = useStore();

  const [isUserMenuOpen, setIsUserMenuOpen] = useState<boolean>(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState<boolean>(false);
  const userMenuRef = useRef<HTMLDivElement | null>(null);
  const langMenuRef = useRef<HTMLDivElement | null>(null);

  // Tìm đơn hàng mới nhất của khách hàng (hoặc phiên hiện tại)
  const recentOrder = activeOrder || (
    currentUser
      ? orders.find((o) => o.userPublicId === currentUser.publicId && o.status !== 'CANCELLED')
      : orders.find((o) => o.status !== 'CANCELLED')
  );

  const getOrderStatusLabel = (status: string) => {
    switch (status) {
      case 'PENDING': return t('status.PENDING');
      case 'PREPARING': return t('status.PREPARING');
      case 'READY': return t('status.READY');
      case 'DELIVERING': return t('status.DELIVERING');
      case 'COMPLETED': return t('status.COMPLETED');
      case 'CANCELLED': return t('status.CANCELLED');
      default: return status;
    }
  };

  const handleViewRecentOrder = () => {
    if (recentOrder) {
      setActiveOrder(recentOrder);
      setCustomerView('order_success');
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setIsUserMenuOpen(false);
      }
      if (langMenuRef.current && !langMenuRef.current.contains(target)) {
        setIsLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  interface LanguageOption {
    code: LanguageCode;
    label: string;
    subLabel: string;
    flag: string;
  }

  const languages: LanguageOption[] = [
    { code: 'vi', label: 'Tiếng Việt', subLabel: 'Vietnam', flag: '🇻🇳' },
    { code: 'en', label: 'English', subLabel: 'United States', flag: '🇺🇸' },
    { code: 'ko', label: '한국어', subLabel: '대한민국', flag: '🇰🇷' }
  ];

  const currentLang = languages.find((l) => l.code === language) || languages[0];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/90 transition-colors">
      {/* Top micro bar with clean lines and refined typography */}
      <div className="bg-[#FAF7F2] border-b border-stone-200/60 text-[11px] text-stone-600 py-1.5 px-4 sm:px-8 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <span className="font-semibold text-stone-800">
            {t('app.deliveryHotline')}
          </span>
          <span className="text-stone-300">|</span>
          <span className="hidden sm:inline font-medium text-stone-500">
            {t('app.topBarPerk')}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {normalizeRole(currentUser?.role) === 'ADMIN' && (
            <button
              type="button"
              onClick={() => setRole('admin')}
              className="cursor-pointer px-2.5 py-0.5 rounded-md text-[10px] font-bold transition flex items-center gap-1.5 border bg-stone-900 text-white border-stone-700 hover:bg-stone-800"
            >
              <ShieldCheck className="w-2.5 h-2.5 text-red-400" />
              <span>{t('nav.adminShort')}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => toggleMock()}
            className={`cursor-pointer px-2.5 py-0.5 rounded-md text-[10px] font-bold transition flex items-center gap-1.5 border ${isMock
              ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
              : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
              }`}
            title={t('app.toggleMock')}
          >
            <Database className="w-2.5 h-2.5" />
            <span>{isMock ? t('app.mockModeActive') : t('app.liveApiActive')}</span>
          </button>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-2">
        {/* Brand Logo with Structural Lines & Typographic Hierarchy */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            goToHome();
          }}
          className="flex items-center gap-2 sm:gap-3 cursor-pointer select-none group shrink-0"
          title={t('nav.backToHome')}
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#D9383A] text-white flex items-center justify-center font-black text-xs sm:text-sm tracking-wider shadow-sm group-hover:bg-[#c42f31] transition">
            CF
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-1.5 sm:gap-2 leading-none">
              <span className="font-brand font-black text-lg sm:text-2xl tracking-tight text-stone-900 group-hover:text-[#D9383A] transition">
                CHICKEN<span className="text-[#D9383A]">FUN</span>
              </span>
              <span className="hidden md:inline text-[9px] font-extrabold tracking-widest text-stone-400 border border-stone-200 px-1.5 py-0.5 rounded uppercase">
                RESTAURANT
              </span>
            </div>
            <span className="text-[10px] text-stone-400 font-medium tracking-wide mt-0.5 hidden lg:block">
              {t('app.tagline')}
            </span>
          </div>
        </a>

        {/* Customer Header Links */}
        {role === 'customer' && (
          <nav className="hidden md:flex items-center gap-1">
            <button
              type="button"
              onClick={goToHome}
              className={`cursor-pointer px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${customerView === 'menu' && !activeProduct
                ? 'bg-red-50 text-[#D9383A]'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                }`}
            >
              <Utensils className="w-3.5 h-3.5" />
              <span>{t('nav.menu')}</span>
            </button>

            <button
              type="button"
              onClick={goToVouchers}
              className={`cursor-pointer px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${customerView === 'vouchers'
                ? 'bg-red-50 text-[#D9383A]'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                }`}
            >
              <Ticket className="w-3.5 h-3.5" />
              <span>{t('nav.vouchers')}</span>
            </button>

            {/* Quick Access to Newly Placed / Active Order (Desktop) */}
            {recentOrder && (
              <button
                type="button"
                onClick={handleViewRecentOrder}
                className={`cursor-pointer px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-2 border shadow-2xs ${customerView === 'order_success' && activeOrder?.id === recentOrder.id
                  ? 'bg-amber-50 text-amber-950 border-amber-300 ring-2 ring-amber-100'
                  : 'bg-white hover:bg-amber-50/60 text-stone-800 border-stone-200 hover:border-amber-300'
                  }`}
                title={t('nav.trackOrderTitle', { orderNumber: recentOrder.orderNumber })}
              >
                <span className="relative flex h-2 w-2 shrink-0">
                  {recentOrder.status !== 'COMPLETED' && (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                  )}
                  <span className={`relative inline-flex rounded-full h-2 w-2 ${recentOrder.status === 'COMPLETED' ? 'bg-stone-400' : 'bg-amber-500'
                    }`} />
                </span>
                <Package className="w-3.5 h-3.5 text-[#D9383A]" />
                <span className="font-mono text-[11px] font-black">{recentOrder.orderNumber}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-extrabold uppercase tracking-tight ${recentOrder.status === 'DELIVERING'
                  ? 'bg-emerald-100 text-emerald-800'
                  : recentOrder.status === 'READY'
                    ? 'bg-blue-100 text-blue-800'
                    : recentOrder.status === 'COMPLETED'
                      ? 'bg-stone-100 text-stone-700'
                      : 'bg-amber-100 text-amber-900'
                  }`}>
                  {getOrderStatusLabel(recentOrder.status)}
                </span>
              </button>
            )}
          </nav>
        )}

        {/* Right Controls - Clean & Minimal */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* User Account & History Merged Hub */}
          {currentUser ? (
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="cursor-pointer flex items-center gap-2 bg-white hover:bg-stone-50 p-1.5 sm:pr-3 rounded-xl border border-stone-200 shadow-2xs transition text-left"
              >
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  className="w-7 h-7 rounded-lg object-cover border border-stone-200"
                />
                <div className="hidden sm:block">
                  <div className="text-[11px] font-bold text-stone-900 leading-tight truncate max-w-[90px]">
                    {currentUser.name}
                  </div>
                  <div className="text-[10px] text-amber-800 font-extrabold leading-none mt-0.5">
                    {currentUser.points.toLocaleString()} pts
                  </div>
                </div>
                <ChevronDown className={`w-3.5 h-3.5 text-stone-400 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* User Account Dropdown Menu */}
              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 max-w-[calc(100vw-1.5rem)] bg-white rounded-2xl shadow-xl border border-stone-200/90 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-2 border-b border-stone-100">
                    <p className="text-xs font-black text-stone-900 truncate">{currentUser.name}</p>
                    <p className="text-[10px] text-stone-400 font-mono truncate">{currentUser.email}</p>
                    <div className="mt-1.5 inline-flex items-center gap-1 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded text-[10px] font-bold text-amber-900">
                      <span>{t('nav.pointsWalletLabel')}</span>
                      <span className="font-mono font-black text-[#D9383A]">{currentUser.points.toLocaleString()} pts</span>
                    </div>
                  </div>

                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => {
                        goToOrderHistory();
                        setIsUserMenuOpen(false);
                      }}
                      className="cursor-pointer w-full px-4 py-2 text-left text-xs font-bold text-stone-700 hover:bg-red-50/50 hover:text-[#D9383A] flex items-center gap-2.5 transition"
                    >
                      <Package className="w-4 h-4 text-stone-400" />
                      <span>{t('nav.orderHistory')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        goToProfile('addresses');
                        setIsUserMenuOpen(false);
                      }}
                      className="cursor-pointer w-full px-4 py-2 text-left text-xs font-bold text-stone-700 hover:bg-red-50/50 hover:text-[#D9383A] flex items-center gap-2.5 transition"
                    >
                      <MapPin className="w-4 h-4 text-stone-400" />
                      <span>{t('nav.addresses')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        goToVouchers();
                        setIsUserMenuOpen(false);
                      }}
                      className="cursor-pointer w-full px-4 py-2 text-left text-xs font-bold text-stone-700 hover:bg-red-50/50 hover:text-[#D9383A] flex items-center gap-2.5 transition"
                    >
                      <Ticket className="w-4 h-4 text-stone-400" />
                      <span>{t('nav.vouchersHub')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        goToProfile('orders');
                        setIsUserMenuOpen(false);
                      }}
                      className="cursor-pointer w-full px-4 py-2 text-left text-xs font-bold text-stone-700 hover:bg-stone-50 flex items-center gap-2.5 transition"
                    >
                      <UserIcon className="w-4 h-4 text-stone-400" />
                      <span>{t('nav.accountInfo')}</span>
                    </button>
                  </div>

                  <div className="pt-1 border-t border-stone-100">
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setIsUserMenuOpen(false);
                      }}
                      className="cursor-pointer w-full px-4 py-2 text-left text-xs font-bold text-red-600 hover:bg-red-50 flex items-center gap-2.5 transition"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{t('auth.logout')}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={goToVouchers}
                className="hidden sm:inline-flex md:hidden cursor-pointer items-center gap-1 text-xs font-bold text-stone-600 hover:text-[#D9383A] px-2.5 py-1.5 rounded-xl border border-stone-200 transition"
                title={t('nav.vouchers')}
              >
                <Ticket className="w-3.5 h-3.5 text-stone-400" />
                <span>{t('nav.vouchers')}</span>
              </button>

              {/* Login & Register Buttons */}
              <button
                type="button"
                onClick={goToLogin}
                className={`cursor-pointer flex items-center gap-1.5 font-bold text-xs px-3 sm:px-3.5 py-2 rounded-xl border transition shadow-2xs ${customerView === 'login'
                  ? 'bg-red-50 text-[#D9383A] border-[#D9383A]'
                  : 'bg-white text-stone-800 hover:bg-stone-50 border-stone-200 hover:border-[#D9383A]'
                  }`}
                title={t('nav.loginTitle')}
              >
                <UserIcon className="w-3.5 h-3.5 text-[#D9383A]" />
                <span>{t('nav.login')}</span>
              </button>

              <button
                type="button"
                onClick={goToRegister}
                className={`cursor-pointer hidden sm:flex items-center gap-1.5 font-bold text-xs px-3.5 py-2 rounded-xl transition shadow-xs ${customerView === 'register'
                  ? 'bg-[#b82b2d] text-white ring-2 ring-red-200'
                  : 'bg-[#D9383A] hover:bg-[#c42f31] text-white'
                  }`}
                title={t('nav.registerTitle')}
              >
                <span>{t('nav.register')}</span>
              </button>
            </div>
          )}

          {/* Custom Cohesive Language Selector */}
          <div className="relative" ref={langMenuRef}>
            <button
              type="button"
              onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
              className={`cursor-pointer flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl border text-xs font-bold transition shadow-2xs ${isLangMenuOpen
                ? 'bg-stone-100 text-stone-900 border-stone-300 ring-2 ring-stone-200'
                : 'bg-white hover:bg-stone-50 text-stone-700 border-stone-200'
                }`}
              title={t('nav.selectLanguage')}
              aria-label={t('nav.selectLanguage')}
              aria-expanded={isLangMenuOpen}
            >
              <Globe className="w-3.5 h-3.5 text-stone-500 shrink-0" />
              <span className="text-xs leading-none">{currentLang.flag}</span>
              <span className="font-mono font-black text-xs uppercase text-stone-900 tracking-wide">
                {currentLang.code}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-stone-400 transition-transform duration-200 ${isLangMenuOpen ? 'rotate-180 text-stone-700' : ''
                  }`}
              />
            </button>

            {/* Language Dropdown Popup */}
            {isLangMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-stone-200/90 py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-stone-400 border-b border-stone-100 flex items-center justify-between">
                  <span>{t('nav.language')}</span>
                  <Globe className="w-3 h-3 text-stone-400" />
                </div>

                <div className="p-1 space-y-0.5">
                  {languages.map((item) => {
                    const isSelected = language === item.code;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => {
                          setLanguage(item.code);
                          setIsLangMenuOpen(false);
                        }}
                        className={`cursor-pointer w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-bold transition ${isSelected
                          ? 'bg-red-50 text-[#D9383A]'
                          : 'text-stone-700 hover:bg-stone-50 hover:text-stone-900'
                          }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-base leading-none">{item.flag}</span>
                          <div className="text-left leading-tight">
                            <div className="font-bold text-xs">{item.label}</div>
                            <div className="text-[10px] text-stone-400 font-medium">
                              {item.subLabel}
                            </div>
                          </div>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-[#D9383A] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Quick Access to Newly Placed / Active Order (Mobile) */}
          {role === 'customer' && recentOrder && (
            <button
              type="button"
              onClick={handleViewRecentOrder}
              className={`md:hidden cursor-pointer relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold transition border shadow-2xs ${customerView === 'order_success' && activeOrder?.id === recentOrder.id
                ? 'bg-amber-50 text-amber-950 border-amber-300 ring-2 ring-amber-100'
                : 'bg-white hover:bg-stone-50 text-stone-800 border-stone-200'
                }`}
              title={t('nav.trackMobileOrderTitle', { orderNumber: recentOrder.orderNumber })}
            >
              <span className="relative flex h-2 w-2 shrink-0">
                {recentOrder.status !== 'COMPLETED' && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                )}
                <span className={`relative inline-flex rounded-full h-2 w-2 ${recentOrder.status === 'COMPLETED' ? 'bg-stone-400' : 'bg-amber-500'
                  }`} />
              </span>
              <Package className="w-3.5 h-3.5 text-[#D9383A]" />
              <span className="text-[11px] font-black font-mono">{t('nav.recentOrder')}</span>
            </button>
          )}

          {/* Dedicated Cart Trigger */}
          {role === 'customer' && (
            <button
              type="button"
              onClick={goToCart}
              className="cursor-pointer relative flex items-center gap-1.5 sm:gap-2 bg-[#D9383A] hover:bg-[#c42f31] text-white font-black px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-xl shadow-sm active:scale-95 transition"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline text-xs sm:text-sm">{t('nav.cart')}</span>
              {cartItemCount > 0 && (
                <span className="bg-white text-[#D9383A] text-[10px] sm:text-[11px] font-black rounded-full h-4.5 min-w-4.5 sm:h-5 sm:min-w-5 px-1 sm:px-1.5 flex items-center justify-center shadow-xs">
                  {cartItemCount}
                </span>
              )}
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
