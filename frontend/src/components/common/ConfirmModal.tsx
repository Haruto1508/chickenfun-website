import React, { useEffect } from 'react';
import {
  AlertTriangle,
  Trash2,
  Ticket,
  Save,
  HelpCircle,
  X,
  Coins
} from 'lucide-react';

export interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string | React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'primary' | 'voucher';
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  message,
  confirmText = 'Xác nhận',
  cancelText = 'Hủy bỏ',
  variant = 'primary',
  onConfirm,
  onCancel,
  isLoading = false
}) => {
  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isLoading) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isLoading, onCancel]);

  if (!isOpen) return null;

  // Icon & Button styling based on action variant
  const getVariantStyles = () => {
    switch (variant) {
      case 'danger':
        return {
          iconBg: 'bg-red-50 border-red-200 text-red-600',
          icon: <Trash2 className="w-6 h-6 text-red-600" />,
          btnConfirm: 'bg-red-600 hover:bg-red-700 text-white shadow-red-200 focus:ring-red-200'
        };
      case 'voucher':
        return {
          iconBg: 'bg-amber-50 border-amber-200 text-amber-700',
          icon: <Coins className="w-6 h-6 text-amber-600" />,
          btnConfirm: 'bg-[#D9383A] hover:bg-[#c42f31] text-white shadow-red-200 focus:ring-red-200'
        };
      case 'warning':
        return {
          iconBg: 'bg-amber-50 border-amber-200 text-amber-600',
          icon: <AlertTriangle className="w-6 h-6 text-amber-600" />,
          btnConfirm: 'bg-amber-600 hover:bg-amber-700 text-white shadow-amber-200 focus:ring-amber-200'
        };
      case 'primary':
      default:
        return {
          iconBg: 'bg-stone-100 border-stone-200 text-stone-800',
          icon: <Save className="w-6 h-6 text-stone-700" />,
          btnConfirm: 'bg-stone-900 hover:bg-stone-800 text-white shadow-stone-200 focus:ring-stone-200'
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-stone-200/90 overflow-hidden animate-in zoom-in-95 duration-150 p-6 sm:p-7 space-y-5"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-headline"
      >
        {/* Header with Icon and Close Button */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 shadow-2xs ${styles.iconBg}`}>
              {styles.icon}
            </div>
            <div>
              <h3 id="modal-headline" className="text-base sm:text-lg font-black text-stone-900 leading-tight">
                {title}
              </h3>
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 mt-0.5 block">
                Yêu cầu xác nhận
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="cursor-pointer text-stone-400 hover:text-stone-700 p-1.5 rounded-xl hover:bg-stone-100 transition"
            title="Đóng hộp thoại"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body Message */}
        <div className="text-xs sm:text-sm text-stone-600 leading-relaxed font-normal bg-stone-50/80 p-4 rounded-2xl border border-stone-200/70">
          {message}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 pt-1">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="cursor-pointer flex-1 py-2.5 sm:py-3 px-4 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-xs sm:text-sm font-bold text-stone-700 transition active:scale-98 disabled:opacity-50"
          >
            {cancelText}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`cursor-pointer flex-1 py-2.5 sm:py-3 px-4 rounded-xl text-xs sm:text-sm font-black transition shadow-xs active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2 ${styles.btnConfirm}`}
          >
            {isLoading ? (
              <span className="inline-block animate-spin mr-1">⏳</span>
            ) : null}
            <span>{confirmText}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
