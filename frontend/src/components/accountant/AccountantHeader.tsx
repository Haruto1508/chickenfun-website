import React, { useState } from 'react';
import {
  BarChart3,
  Globe,
  Database,
  Store,
  CreditCard,
  ShieldCheck,
  ChevronDown,
  FileSpreadsheet
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { LanguageCode } from '../../types';

export const AccountantHeader: React.FC = () => {
  const {
    setRole,
    language,
    setLanguage,
    isMock,
    toggleMock,
    goToHome,
    setCustomerView
  } = useStore();

  const [isLangMenuOpen, setIsLangMenuOpen] = useState<boolean>(false);

  const languages: { code: LanguageCode; label: string }[] = [
    { code: 'vi', label: 'Tiếng Việt' },
    { code: 'en', label: 'English' },
    { code: 'ko', label: '한국어' }
  ];

  return (
    <header className="bg-[#18181B] text-white border-b border-stone-800 sticky top-0 z-40 select-none shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Left: Accountant Branding */}
        <div
          onClick={goToHome}
          className="flex items-center gap-3 cursor-pointer group select-none"
          title="Về trang chủ thực đơn"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white flex items-center justify-center font-black text-xs shadow-sm group-hover:from-emerald-400 group-hover:to-teal-600 transition">
            ACC
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-sm tracking-wide text-white uppercase group-hover:text-emerald-400 transition">
                Chicken<span className="text-emerald-400">Fun</span> Finance Portal
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-950/90 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded-full">
                <FileSpreadsheet className="w-3 h-3 text-emerald-400" />
                Kế Toán & Đối Soát
              </span>
            </div>
            <div className="text-[11px] text-stone-400 mt-0.5">
              Quản lý sổ cái doanh thu, công nợ, thuế VAT & đối soát SePay VietQR
            </div>
          </div>
        </div>

        {/* Right: Tools & Role Switch */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Mock/Live Toggle */}
          <button
            type="button"
            onClick={() => toggleMock()}
            className={`cursor-pointer px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition flex items-center gap-1.5 border ${
              isMock
                ? 'bg-amber-950/80 text-amber-300 border-amber-800 hover:bg-amber-900/60'
                : 'bg-emerald-950/80 text-emerald-300 border-emerald-800 hover:bg-emerald-900/60'
            }`}
            title="Chuyển đổi chế độ cơ sở dữ liệu"
          >
            <Database className="w-3 h-3" />
            <span className="hidden sm:inline">{isMock ? 'Mock DB' : 'Live API'}</span>
          </button>

          {/* Language Switcher */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
              className="cursor-pointer flex items-center gap-1.5 bg-stone-800 hover:bg-stone-700 px-2.5 py-1.5 rounded-xl border border-stone-700 text-xs font-bold transition"
            >
              <Globe className="w-3.5 h-3.5 text-stone-300" />
              <span className="uppercase text-[11px]">{language}</span>
              <ChevronDown className="w-3 h-3 text-stone-400" />
            </button>

            {isLangMenuOpen && (
              <div className="absolute right-0 mt-2 w-36 bg-stone-800 border border-stone-700 rounded-xl shadow-xl py-1 z-50 animate-in fade-in">
                {languages.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => {
                      setLanguage(l.code);
                      setIsLangMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs font-medium transition ${
                      language === l.code
                        ? 'bg-emerald-600 text-white font-bold'
                        : 'text-stone-300 hover:bg-stone-700'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Switch to Admin */}
          <button
            type="button"
            onClick={() => setRole('admin')}
            className="cursor-pointer bg-stone-800 hover:bg-stone-700 text-stone-200 px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border border-stone-700 shadow-2xs"
            title="Mở trang Quản trị Admin"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-red-400" />
            <span className="hidden md:inline">Admin</span>
          </button>

          {/* Switch to POS */}
          <button
            type="button"
            onClick={() => setRole('seller')}
            className="cursor-pointer bg-stone-800 hover:bg-stone-700 text-stone-200 px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border border-stone-700 shadow-2xs"
            title="Mở màn hình Thu ngân POS"
          >
            <CreditCard className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Quầy POS</span>
          </button>

          {/* Switch to Customer Web */}
          <button
            type="button"
            onClick={() => {
              setRole('customer');
              setCustomerView('menu');
            }}
            className="cursor-pointer bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-2xs"
            title="Xem giao diện Khách hàng"
          >
            <Store className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Web Khách Hàng</span>
          </button>

          <span className="sr-only">
            <BarChart3 className="w-3 h-3" />
          </span>
        </div>
      </div>
    </header>
  );
};
