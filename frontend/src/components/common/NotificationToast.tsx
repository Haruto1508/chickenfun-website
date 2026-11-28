import React from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

/**
 * Centered Notification Modal Component
 * Displays system notifications, alerts, success, and error messages
 * in an elegant, centered modal dialog with backdrop blur.
 */
export const NotificationToast: React.FC = () => {
  const { t } = useTranslation();
  const { notifications, dismissNotification } = useStore();

  if (notifications.length === 0) return null;

  // Show the latest notification in queue
  const current = notifications[notifications.length - 1];

  let Icon = CheckCircle2;
  let iconBg = 'bg-emerald-50 text-emerald-600 border-emerald-200 ring-emerald-50';
  let defaultTitle = t('common.success', 'Thành công');
  let btnColor = 'bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-300 text-white';

  if (current.type === 'error') {
    Icon = AlertTriangle;
    iconBg = 'bg-red-50 text-[#D9383A] border-red-200 ring-red-50';
    defaultTitle = t('common.error', 'Đã xảy ra lỗi');
    btnColor = 'bg-[#D9383A] hover:bg-[#c42f31] focus:ring-red-300 text-white';
  } else if (current.type === 'warning') {
    Icon = AlertCircle;
    iconBg = 'bg-amber-50 text-amber-600 border-amber-200 ring-amber-50';
    defaultTitle = t('common.warning', 'Lưu ý');
    btnColor = 'bg-[#EAA023] hover:bg-[#d48e1b] focus:ring-amber-300 text-white';
  } else if (current.type === 'info') {
    Icon = Info;
    iconBg = 'bg-blue-50 text-blue-600 border-blue-200 ring-blue-50';
    defaultTitle = t('common.info', 'Thông báo');
    btnColor = 'bg-stone-900 hover:bg-stone-800 focus:ring-stone-400 text-white';
  }

  const modalTitle = current.title || defaultTitle;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px] animate-in fade-in duration-200"
      onClick={() => dismissNotification(current.id)}
    >
      <div
        className="bg-white rounded-[2rem] p-6 sm:p-7 max-w-sm w-full shadow-2xl border border-stone-200/80 text-center space-y-4 animate-in zoom-in-95 duration-200 relative select-none"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Close X Button */}
        <button
          type="button"
          onClick={() => dismissNotification(current.id)}
          className="cursor-pointer absolute top-4 right-4 p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition"
          aria-label="Đóng"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Queue Counter if multiple notifications exist */}
        {notifications.length > 1 && (
          <span className="absolute top-4 left-5 text-[10px] font-bold text-stone-400 bg-stone-100 px-2 py-0.5 rounded-full">
            {notifications.length} thông báo
          </span>
        )}

        {/* Icon Badge */}
        <div className="pt-2">
          <div
            className={`w-14 h-14 mx-auto rounded-2xl border flex items-center justify-center shadow-xs ring-4 ${iconBg}`}
          >
            <Icon className="w-7 h-7" />
          </div>
        </div>

        {/* Modal Title & Message */}
        <div className="space-y-1.5 px-2">
          <h3 className="font-black text-base sm:text-lg text-stone-900 leading-snug">
            {modalTitle}
          </h3>
          <p className="text-xs sm:text-sm text-stone-600 font-medium leading-relaxed break-words whitespace-pre-line">
            {current.message}
          </p>
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => dismissNotification(current.id)}
            className={`cursor-pointer w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold shadow-sm transition active:scale-98 focus:outline-none focus:ring-2 ${btnColor}`}
          >
            {t('common.confirm', 'Đồng ý')}
          </button>
        </div>
      </div>
    </div>
  );
};
