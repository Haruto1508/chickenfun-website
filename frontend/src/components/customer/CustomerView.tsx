import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ShoppingBag, ArrowRight, Search, Loader2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { HeroBanner } from './HeroBanner';
import { CategoryBar } from './CategoryBar';
import { FoodCard } from './FoodCard';
import { CulinaryStoryBanner } from './CulinaryStoryBanner';
import { ProductDetailPage } from './ProductDetailPage';
import { CheckoutPage } from './CheckoutPage';
import { CartPage } from './CartPage';
import { OrderHistoryPage } from './OrderHistoryPage';
import { OrderTrackingPage } from './OrderTrackingPage';
import { UserProfilePage } from './UserProfilePage';
import { VoucherShopPage } from './VoucherShopPage';
import { AuthPage } from './AuthPage';
import { ErrorBoundary } from '../common/ErrorBoundary';

const ITEMS_PER_PAGE = 8;

/**
 * Menu View Component: Contains infinite scroll, category filtering,
 * search, and food catalog grid. Separated to ensure strict compliance with React Rules of Hooks.
 */
const CustomerMenuView: React.FC = () => {
  const { t } = useTranslation();
  const {
    products,
    selectedCategory,
    searchQuery,
    selectedFilter,
    cartItemCount,
    cartTotal,
    viewProductDetail,
    goToCart,
    formatCurrency
  } = useStore();

  // Infinite Scroll State
  const [visibleCount, setVisibleCount] = useState<number>(ITEMS_PER_PAGE);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const observerTargetRef = useRef<HTMLDivElement | null>(null);

  // Filtered products calculation
  const filteredProducts = products.filter((p) => {
    const matchCategory = selectedCategory === 'all' || p.categoryId === selectedCategory;
    const matchFilter =
      selectedFilter === 'all' ||
      (selectedFilter === 'spicy' && p.isSpicy) ||
      (selectedFilter === 'combo' && p.isCombo);
    const matchSearch =
      !searchQuery.trim() ||
      p.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.name.vi.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.name.en.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.name.ko.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.vi.toLowerCase().includes(searchQuery.toLowerCase());

    return matchCategory && matchFilter && matchSearch;
  });

  // Reset pagination when category, filter, or search changes
  useEffect(() => {
    setVisibleCount(ITEMS_PER_PAGE);
    setIsLoadingMore(false);
  }, [selectedCategory, selectedFilter, searchQuery]);

  // Infinite Scroll Observer
  useEffect(() => {
    const target = observerTargetRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const firstEntry = entries[0];
        if (
          firstEntry.isIntersecting &&
          !isLoadingMore &&
          visibleCount < filteredProducts.length
        ) {
          setIsLoadingMore(true);
          setTimeout(() => {
            setVisibleCount((prev) =>
              Math.min(prev + ITEMS_PER_PAGE, filteredProducts.length)
            );
            setIsLoadingMore(false);
          }, 380);
        }
      },
      {
        root: null,
        rootMargin: '220px',
        threshold: 0.1
      }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [isLoadingMore, visibleCount, filteredProducts.length]);

  const handleManualLoadMore = () => {
    if (isLoadingMore || visibleCount >= filteredProducts.length) return;
    setIsLoadingMore(true);
    setTimeout(() => {
      setVisibleCount((prev) =>
        Math.min(prev + ITEMS_PER_PAGE, filteredProducts.length)
      );
      setIsLoadingMore(false);
    }, 300);
  };

  const displayedProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 animate-in fade-in duration-300">
      {/* Hero Banner */}
      <HeroBanner />

      {/* Culinary Brand Story & Craftsmanship */}
      <CulinaryStoryBanner />

      {/* Category Nav and Filters */}
      <CategoryBar />

      {/* Menu Section Header with Artistic Culinary Flourish */}
      <div className="my-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200/80 pb-5">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight font-display flex items-center gap-2">
              <span className="text-[#D9383A]">✦</span>
              <span>{t('customer.menuTitle')}</span>
            </h2>
            {filteredProducts.length > 0 && (
              <span className="text-[11px] font-bold text-amber-900 bg-amber-100/90 px-3 py-1 rounded-full border border-amber-300 shadow-2xs">
                {t('customer.showingCount', {
                  visible: displayedProducts.length,
                  total: filteredProducts.length
                })}
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-stone-500 mt-1.5 flex items-center gap-2">
            <span>{t('customer.menuSubtitle')}</span>
            <span className="text-stone-300">•</span>
            <span className="text-[#D9383A] font-semibold">Chiên nóng giòn theo từng đơn</span>
          </p>
        </div>

        {cartItemCount > 0 && (
          <button
            type="button"
            onClick={goToCart}
            className="cursor-pointer hidden sm:inline-flex items-center gap-2.5 bg-gradient-to-r from-[#D9383A] to-[#E54848] hover:from-[#c42f31] hover:to-[#D9383A] text-white px-5 py-3 rounded-2xl text-xs font-black shadow-md shadow-red-500/20 transition-all active:scale-95 border border-white/20"
          >
            <ShoppingBag className="w-4 h-4 text-amber-200" />
            <span>Xem giỏ hàng ({cartItemCount}) • {formatCurrency(cartTotal)}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-stone-200/80 space-y-3">
          <div className="w-12 h-12 mx-auto rounded-full bg-stone-100 flex items-center justify-center text-stone-400">
            <Search className="w-5 h-5" />
          </div>
          <h3 className="font-black text-stone-800 text-base">
            Không tìm thấy món phù hợp
          </h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            Vui lòng thử tìm kiếm với từ khóa khác hoặc chọn xem tất cả danh mục.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {displayedProducts.map((product) => (
              <FoodCard
                key={product.id}
                product={product}
                onCustomize={(prod) => viewProductDetail(prod)}
              />
            ))}
          </div>

          {/* Invisible sentinel anchor to observe viewport scroll */}
          <div ref={observerTargetRef} className="h-4 w-full" />

          {/* Loading More Spinner indicator */}
          {isLoadingMore && (
            <div className="py-8 flex items-center justify-center animate-in fade-in duration-200">
              <div className="inline-flex items-center gap-2.5 bg-white px-5 py-2.5 rounded-full border border-stone-200/90 shadow-2xs text-xs font-semibold text-stone-700">
                <Loader2 className="w-4 h-4 animate-spin text-[#D9383A]" />
                <span>{t('customer.loadingMore')}</span>
              </div>
            </div>
          )}

          {/* Fallback button if user wants to click immediately */}
          {!isLoadingMore && hasMore && (
            <div className="py-6 text-center">
              <button
                type="button"
                onClick={handleManualLoadMore}
                className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-stone-300 hover:border-[#D9383A] bg-white text-xs font-bold text-stone-700 hover:text-[#D9383A] transition shadow-2xs hover:shadow-xs active:scale-98"
              >
                <span>{t('customer.loadMoreButton')}</span>
                <span className="text-[10px] font-mono text-stone-400">
                  (+{Math.min(ITEMS_PER_PAGE, filteredProducts.length - visibleCount)})
                </span>
              </button>
            </div>
          )}

          {/* All Items Loaded Architectural Divider */}
          {!hasMore && filteredProducts.length > 0 && (
            <div className="pt-10 pb-6 text-center">
              <div className="relative flex py-4 items-center">
                <div className="flex-grow border-t border-stone-200"></div>
                <span className="flex-shrink mx-4 text-xs font-mono text-stone-400 bg-[#FAF7F2] px-3">
                  {t('customer.allLoaded', { count: filteredProducts.length })}
                </span>
                <div className="flex-grow border-t border-stone-200"></div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Floating Mobile Cart Bar */}
      {cartItemCount > 0 && (
        <div className="sm:hidden fixed bottom-18 left-3 right-3 z-30 animate-in slide-in-from-bottom duration-300">
          <button
            onClick={goToCart}
            className="cursor-pointer w-full bg-gradient-to-r from-[#D9383A] to-[#E55353] text-white p-3.5 rounded-2xl shadow-2xl border border-white/20 flex items-center justify-between font-black text-sm active:scale-98 transition"
          >
            <div className="flex items-center gap-2">
              <span className="bg-white text-[#D9383A] px-2.5 py-0.5 rounded-full text-xs font-black shadow-2xs">
                {cartItemCount}
              </span>
              <span>{t('customer.cartTitle')}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-amber-200 font-bold">{formatCurrency(cartTotal)}</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </button>
        </div>
      )}
    </div>
  );
};

/**
 * Main Customer View Controller: Selects and renders the appropriate page view.
 * Kept completely stateless and free of hook-ordering issues.
 */
export const CustomerView: React.FC = () => {
  const { customerView, activeProduct, setCustomerView } = useStore();

  switch (customerView) {
    case 'product_detail':
      return activeProduct ? (
        <ErrorBoundary>
          <ProductDetailPage
            product={activeProduct}
            onBack={() => setCustomerView('menu')}
          />
        </ErrorBoundary>
      ) : (
        <ErrorBoundary>
          <CustomerMenuView />
        </ErrorBoundary>
      );

    case 'cart':
      return (
        <ErrorBoundary>
          <CartPage />
        </ErrorBoundary>
      );

    case 'checkout':
      return (
        <ErrorBoundary>
          <CheckoutPage />
        </ErrorBoundary>
      );

    case 'order_success':
      return (
        <ErrorBoundary>
          <OrderTrackingPage />
        </ErrorBoundary>
      );

    case 'profile':
      return (
        <ErrorBoundary>
          <UserProfilePage />
        </ErrorBoundary>
      );

    case 'vouchers':
      return (
        <ErrorBoundary>
          <VoucherShopPage />
        </ErrorBoundary>
      );

    case 'order_history':
      return (
        <ErrorBoundary>
          <OrderHistoryPage />
        </ErrorBoundary>
      );

    case 'login':
      return (
        <ErrorBoundary>
          <AuthPage initialMode="login" />
        </ErrorBoundary>
      );

    case 'register':
      return (
        <ErrorBoundary>
          <AuthPage initialMode="register" />
        </ErrorBoundary>
      );

    case 'menu':
    default:
      return (
        <ErrorBoundary>
          <CustomerMenuView />
        </ErrorBoundary>
      );
  }
};
