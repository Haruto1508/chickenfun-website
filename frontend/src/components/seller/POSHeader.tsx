import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  UserCheck,
  Clock,
  Globe,
  Database,
  Store,
  ShieldCheck,
  ChevronDown,
  BarChart3
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { LanguageCode } from '../../types';

export const POSHeader: React.FC = () => {
  const { t } = useTranslation();
  const {
    setRole,
    language,
    setLanguage,
    isMock,
    toggleMock,
    goToHome,
    setCustomerView
  } = useStore();

  const [currentTime, setCurrentTime] = useState<string>('');
  const [isLangMenuOpen, setIsLangMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('vi-VN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const languages: { code: LanguageCode; label: string }[] = [
    { code: 'vi', label: 'Tiếng Việt' },
    { code: 'en', label: 'English' },
    { code: 'ko', label: '한국어' }
  ];

  return (
    <header className="bg-stone-900 text-white border-b border-stone-800 shrink-0 z-40 select-none shadow-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-15 flex items-center justify-between gap-3">
        {/* Left: POS Branding & Terminal Info */}
        <div
          onClick={goToHome}
          className="flex items-center gap-3 cursor-pointer group select-none"
          title="Về trang chủ thực đơn"
        >
          <div className="w-9 h-9 rounded-xl bg-[#D9383A] text-white flex items-center justify-center font-black text-sm shadow-sm group-hover:bg-[#c42f31] transition">
            POS
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-sm tracking-wide text-white uppercase group-hover:text-red-400 transition">
                Chicken<span className="text-[#D9383A]">Fun</span> POS Terminal
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-800 px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Quầy 01 • Trực tuyến
              </span>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-stone-400 mt-0.5">
              <span className="flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5 text-stone-300" />
                {t('seller.cashierName')}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-stone-300" />
                {t('seller.shift')}
              </span>
            </div>
          </div>
        </div>

        {/* Center: Live Clock */}
        <div className="hidden md:flex items-center gap-2 bg-stone-800/80 px-3.5 py-1.5 rounded-xl border border-stone-700/80 font-mono text-xs font-bold text-stone-200">
          <Clock className="w-3.5 h-3.5 text-amber-400" />
          <span>{currentTime || '00:00:00'}</span>
        </div>

        {/* Right: POS Tools & Role Switch */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Mock/Live Database Toggle */}
          <button
            type="button"
            onClick={() => toggleMock()}
            className={`cursor-pointer px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition flex items-center gap-1.5 border ${
              isMock
                ? 'bg-amber-950/80 text-amber-300 border-amber-800 hover:bg-amber-900/60'
                : 'bg-emerald-950/80 text-emerald-300 border-emerald-800 hover:bg-emerald-900/60'
            }`}
            title="Chuyển đổi dữ liệu Mock / Live"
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
                      language === l.code ? 'bg-[#D9383A] text-white font-bold' : 'text-stone-300 hover:bg-stone-700'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Switch to Customer Web */}
          <button
            type="button"
            onClick={() => {
              setRole('customer');
              setCustomerView('menu');
            }}
            className="cursor-pointer bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border border-white/15 shadow-2xs"
            title="Chuyển sang giao diện đặt món của Khách Hàng"
          >
            <Store className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden sm:inline">Về Cửa Hàng</span>
          </button>

          {/* Switch to Accountant */}
          <button
            type="button"
            onClick={() => setRole('accountant')}
            className="cursor-pointer bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border border-stone-700 shadow-2xs"
            title={t('accountant.portalName')}
          >
            <BarChart3 className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden md:inline">{t('nav.accountantShort')}</span>
          </button>

          {/* Switch to Admin */}
          <button
            type="button"
            onClick={() => setRole('admin')}
            className="cursor-pointer bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border border-stone-700 shadow-2xs"
            title="Đến trang Quản trị Admin"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-stone-400" />
            <span className="hidden md:inline">Admin</span>
          </button>
        </div>
      </div>
    </header>
  );
};
