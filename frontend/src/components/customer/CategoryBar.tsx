import React from 'react';
import { useTranslation } from 'react-i18next';
import { Search, X, ChevronLeft, ChevronRight, Flame, Sparkles, Utensils } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useDragScroll } from '../../hooks/useDragScroll';

const CATEGORY_META: Record<string, { icon: string; badge?: string; badgeColor?: string }> = {
  all: { icon: '🍽️' },
  cat_combo: { icon: '🎁', badge: 'TIẾT KIỆM 30%', badgeColor: 'bg-amber-100 text-amber-900 border-amber-300' },
  cat_chicken: { icon: '🍗', badge: 'HOT', badgeColor: 'bg-red-100 text-[#D9383A] border-red-200' },
  cat_burger_pasta: { icon: '🍔', badge: 'MỚI', badgeColor: 'bg-orange-100 text-orange-900 border-orange-200' },
  cat_rice: { icon: '🍚', badge: 'NO LÂU', badgeColor: 'bg-yellow-100 text-yellow-900 border-yellow-200' },
  cat_sides_dessert: { icon: '🥤', badge: 'MÁT LẠNH', badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-200' }
};

export const CategoryBar: React.FC = () => {
  const { t } = useTranslation();
  const {
    categories,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    selectedFilter,
    setSelectedFilter,
    getLocalizedText
  } = useStore();

  const {
    canScrollLeft: canScrollCategoriesLeft,
    canScrollRight: canScrollCategoriesRight,
    scrollLeft: scrollCategoriesLeft,
    scrollRight: scrollCategoriesRight,
    isDragging: isDraggingCategory,
    dragProps: categoryDragProps,
  } = useDragScroll<HTMLDivElement>();

  const {
    canScrollLeft: canScrollFiltersLeft,
    canScrollRight: canScrollFiltersRight,
    scrollLeft: scrollFiltersLeft,
    scrollRight: scrollFiltersRight,
    isDragging: isDraggingFilters,
    dragProps: filterDragProps,
  } = useDragScroll<HTMLDivElement>();

  return (
    <div className="space-y-4 my-6">
      {/* Search and Quick Filters Row */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Sleek Minimalist Search Bar with Warm Food Accent */}
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('nav.search')}
            className="w-full pl-10 pr-9 py-2.5 bg-white rounded-2xl border border-stone-200/90 focus:border-[#D9383A] focus:outline-none focus:ring-2 focus:ring-red-100 text-xs sm:text-sm text-stone-900 shadow-2xs transition placeholder-stone-400"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="cursor-pointer absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 bg-stone-100 w-5 h-5 rounded-md flex items-center justify-center transition"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter Chips: All / Spicy / Combo with Stylized Food Accents */}
        <div className="relative flex items-center group w-full md:w-auto">
          {canScrollFiltersLeft && (
            <button
              type="button"
              onClick={scrollFiltersLeft}
              className="cursor-pointer absolute -left-1.5 z-10 w-6 h-6 rounded-full bg-white/95 shadow-md border border-stone-200 flex items-center justify-center text-stone-600 hover:text-[#D9383A] transition active:scale-90"
              title="Cuộn sang trái"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          )}

          <div
            {...filterDragProps}
            className={`flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 touch-pan-x no-scrollbar scrollbar-none select-none ${
              isDraggingFilters ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            <button
              type="button"
              onClick={() => setSelectedFilter('all')}
              className={`shrink-0 cursor-pointer px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap border select-none ${
                selectedFilter === 'all'
                  ? 'bg-stone-900 text-white border-stone-900 shadow-sm'
                  : 'bg-white text-stone-700 hover:text-stone-900 border-stone-200 hover:bg-stone-50'
              }`}
            >
              <Utensils className="w-3.5 h-3.5" />
              <span>{t('customer.all')}</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedFilter('spicy')}
              className={`shrink-0 cursor-pointer px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap border select-none ${
                selectedFilter === 'spicy'
                  ? 'bg-[#D9383A] text-white border-[#D9383A] shadow-sm shadow-red-500/20'
                  : 'bg-white text-stone-700 hover:text-[#D9383A] border-stone-200 hover:bg-stone-50'
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-orange-400" />
              <span>{t('customer.filterSpicy')}</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedFilter('combo')}
              className={`shrink-0 cursor-pointer px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap border select-none ${
                selectedFilter === 'combo'
                  ? 'bg-[#EAA023] text-white border-[#EAA023] shadow-sm shadow-amber-500/20'
                  : 'bg-white text-stone-700 hover:text-amber-800 border-stone-200 hover:bg-stone-50'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{t('customer.filterCombo')}</span>
            </button>
          </div>

          {canScrollFiltersRight && (
            <button
              type="button"
              onClick={scrollFiltersRight}
              className="cursor-pointer absolute -right-1.5 z-10 w-6 h-6 rounded-full bg-white/95 shadow-md border border-stone-200 flex items-center justify-center text-stone-600 hover:text-[#D9383A] transition active:scale-90"
              title="Cuộn sang phải"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Categories Horizontal Scroller with Appetizing Badges */}
      <div className="relative flex items-center group">
        {canScrollCategoriesLeft && (
          <button
            type="button"
            onClick={scrollCategoriesLeft}
            className="cursor-pointer absolute -left-2 z-10 w-7 h-7 rounded-full bg-white/95 shadow-md border border-stone-200 flex items-center justify-center text-stone-600 hover:text-[#D9383A] transition active:scale-90"
            title="Cuộn sang trái"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}

        <div
          {...categoryDragProps}
          className={`flex items-center gap-2.5 overflow-x-auto pb-2 border-b border-stone-200/80 -mx-4 px-4 sm:mx-0 sm:px-0 touch-pan-x no-scrollbar scrollbar-none select-none w-full ${
            isDraggingCategory ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {/* All category pill */}
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`shrink-0 cursor-pointer px-4 py-2 rounded-2xl text-xs sm:text-sm font-black whitespace-nowrap transition-all border select-none flex items-center gap-2 ${
              selectedCategory === 'all'
                ? 'bg-[#D9383A] text-white border-[#D9383A] shadow-md shadow-red-500/20 scale-102'
                : 'bg-white text-stone-700 hover:text-stone-900 border-stone-200 hover:border-stone-300 hover:bg-stone-50'
            }`}
          >
            <span className="text-base leading-none">🍽️</span>
            <span>{t('nav.allCategories')}</span>
          </button>

          {/* Dynamic categories */}
          {categories.map((category) => {
            const isSelected = selectedCategory === category.id;
            const meta = CATEGORY_META[category.id] || { icon: '🍗' };

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => setSelectedCategory(category.id)}
                className={`shrink-0 cursor-pointer px-4 py-2 rounded-2xl text-xs sm:text-sm font-black whitespace-nowrap transition-all border select-none flex items-center gap-2 ${
                  isSelected
                    ? 'bg-[#D9383A] text-white border-[#D9383A] shadow-md shadow-red-500/20 scale-102'
                    : 'bg-white text-stone-700 hover:text-stone-900 border-stone-200 hover:border-stone-300 hover:bg-stone-50'
                }`}
              >
                <span className="text-base leading-none">{meta.icon}</span>
                <span>{getLocalizedText(category.name)}</span>
                {meta.badge && (
                  <span
                    className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded-md uppercase tracking-wider ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : meta.badgeColor || 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {meta.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {canScrollCategoriesRight && (
          <button
            type="button"
            onClick={scrollCategoriesRight}
            className="cursor-pointer absolute -right-2 z-10 w-7 h-7 rounded-full bg-white/95 shadow-md border border-stone-200 flex items-center justify-center text-stone-600 hover:text-[#D9383A] transition active:scale-90"
            title="Cuộn sang phải"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
