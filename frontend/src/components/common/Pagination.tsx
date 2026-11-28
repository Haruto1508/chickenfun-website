import React from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
  className?: string;
  itemLabel?: string;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [5, 10, 20],
  className = '',
  itemLabel
}) => {
  const { t } = useTranslation();

  if (totalItems === 0) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  // Generate page numbers with smart ellipsis
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, '...', totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
      }
    }
    return pages;
  };

  return (
    <div
      className={`flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-stone-200/80 text-xs ${className}`}
    >
      {/* Items Count and Range Info */}
      <div className="text-stone-500 font-medium flex items-center gap-2">
        <span>
          {t('pagination.showing', 'Hiển thị')}{' '}
          <strong className="text-stone-900 font-mono font-bold">
            {startItem} - {endItem}
          </strong>{' '}
          {t('pagination.of', 'trên')}{' '}
          <strong className="text-stone-900 font-mono font-bold">{totalItems}</strong>{' '}
          {itemLabel || t('pagination.items', 'kết quả')}
        </span>

        {onPageSizeChange && (
          <div className="flex items-center gap-1.5 ml-2 pl-2 border-l border-stone-200">
            <span className="text-[11px] text-stone-400">
              {t('pagination.perPage', 'mỗi trang')}:
            </span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="bg-stone-50 border border-stone-200 rounded-lg px-2 py-0.5 text-xs font-bold text-stone-700 cursor-pointer focus:outline-none focus:border-[#D9383A]"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Page Navigation Controls */}
      {totalPages > 1 && (
        <div className="flex items-center gap-1">
          {/* First page button */}
          <button
            type="button"
            onClick={() => onPageChange(1)}
            disabled={currentPage <= 1}
            className="cursor-pointer p-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 disabled:opacity-30 disabled:cursor-not-allowed transition text-stone-600"
            title={t('pagination.first', 'Trang đầu')}
            aria-label={t('pagination.first', 'Trang đầu')}
          >
            <ChevronsLeft className="w-3.5 h-3.5" />
          </button>

          {/* Previous page button */}
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            className="cursor-pointer p-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 disabled:opacity-30 disabled:cursor-not-allowed transition text-stone-600"
            title={t('pagination.prev', 'Trang trước')}
            aria-label={t('pagination.prev', 'Trang trước')}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          {/* Page numbers */}
          <div className="flex items-center gap-1 px-1">
            {getPageNumbers().map((p, idx) => {
              if (typeof p === 'string') {
                return (
                  <span
                    key={`ellipsis-${idx}`}
                    className="px-1 text-stone-400 font-bold select-none"
                  >
                    ...
                  </span>
                );
              }
              const isActive = p === currentPage;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => onPageChange(p)}
                  className={`cursor-pointer min-w-7 h-7 px-2 rounded-lg text-xs font-bold transition flex items-center justify-center font-mono ${
                    isActive
                      ? 'bg-[#D9383A] text-white shadow-xs'
                      : 'text-stone-700 bg-white border border-stone-200 hover:bg-stone-100 hover:text-stone-900'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {p}
                </button>
              );
            })}
          </div>

          {/* Next page button */}
          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className="cursor-pointer p-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 disabled:opacity-30 disabled:cursor-not-allowed transition text-stone-600"
            title={t('pagination.next', 'Trang sau')}
            aria-label={t('pagination.next', 'Trang sau')}
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          {/* Last page button */}
          <button
            type="button"
            onClick={() => onPageChange(totalPages)}
            disabled={currentPage >= totalPages}
            className="cursor-pointer p-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 disabled:opacity-30 disabled:cursor-not-allowed transition text-stone-600"
            title={t('pagination.last', 'Trang cuối')}
            aria-label={t('pagination.last', 'Trang cuối')}
          >
            <ChevronsRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
