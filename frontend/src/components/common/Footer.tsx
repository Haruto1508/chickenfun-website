import React from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from '../../context/StoreContext';

export const Footer: React.FC = () => {
  const { t } = useTranslation();
  const { setRole, setCustomerView, goToHome } = useStore();

  return (
    <footer className="bg-[#1C1A17] text-stone-300 mt-20 pt-16 pb-12 border-t border-stone-800 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand Col */}
          <div className="space-y-4 md:col-span-1">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                goToHome();
              }}
              className="flex items-center gap-2.5 cursor-pointer select-none group"
              title={t('nav.backToHome')}
            >
              <div className="w-8 h-8 rounded-lg bg-[#D9383A] text-white flex items-center justify-center font-black text-xs tracking-wider shadow-sm group-hover:bg-[#c42f31] transition">
                CF
              </div>
              <span className="text-xl font-brand font-black tracking-tight text-white group-hover:text-red-400 transition">
                CHICKEN<span className="text-[#D9383A]">FUN</span>
              </span>
            </a>
            <p className="text-xs text-stone-400 leading-relaxed font-normal">
              {t('app.tagline')}
            </p>
            <div className="inline-block text-[11px] text-stone-400 font-medium border border-stone-800 px-3 py-1 rounded-md">
              {t('footer.freshChicken')}
            </div>
          </div>

          {/* Quick Info Col */}
          <div className="space-y-3 text-xs text-stone-400">
            <h4 className="font-bold text-xs text-white uppercase tracking-wider">
              {t('footer.contactTitle')}
            </h4>
            <div className="space-y-1.5 leading-relaxed">
              <div>{t('footer.hotline')}</div>
              <div>{t('footer.openingHours')}</div>
              <div className="text-stone-500">{t('footer.address')}</div>
            </div>
          </div>

          {/* System Links */}
          <div className="space-y-3 text-xs text-stone-400">
            <h4 className="font-bold text-xs text-white uppercase tracking-wider">
              {t('footer.modulesTitle')}
            </h4>
            <ul className="space-y-2">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setRole('customer');
                    setCustomerView('menu');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="cursor-pointer hover:text-white transition flex items-center gap-2 text-left"
                >
                  <span className="w-1 h-1 rounded-full bg-[#D9383A]" />
                  <span className="font-medium text-stone-300">{t('nav.roleCustomer')}</span>
                  <span className="text-[11px] text-stone-500">({t('footer.customerDesc')})</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setRole('seller');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="cursor-pointer hover:text-white transition flex items-center gap-2 text-left"
                >
                  <span className="w-1 h-1 rounded-full bg-[#EAA023]" />
                  <span className="font-medium text-stone-300">{t('nav.roleSeller')}</span>
                  <span className="text-[11px] text-stone-500">({t('footer.sellerDesc')})</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setRole('admin');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="cursor-pointer hover:text-white transition flex items-center gap-2 text-left"
                >
                  <span className="w-1 h-1 rounded-full bg-blue-500" />
                  <span className="font-medium text-stone-300">{t('nav.roleAdmin')}</span>
                  <span className="text-[11px] text-stone-500">({t('footer.adminDesc')})</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setRole('accountant');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="cursor-pointer hover:text-white transition flex items-center gap-2 text-left"
                >
                  <span className="w-1 h-1 rounded-full bg-emerald-500" />
                  <span className="font-medium text-stone-300">{t('nav.roleAccountant')}</span>
                  <span className="text-[11px] text-stone-500">({t('footer.accountantDesc')})</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Tech Architecture */}
          <div className="space-y-3 text-xs text-stone-400">
            <h4 className="font-bold text-xs text-white uppercase tracking-wider">
              {t('footer.techTitle')}
            </h4>
            <p className="text-[11px] leading-relaxed text-stone-400">
              • {t('footer.frontendTech')}
            </p>
            <p className="text-[11px] leading-relaxed text-stone-400">
              • {t('footer.backendTech')}
            </p>
            <p className="text-[11px] leading-relaxed text-stone-400">
              • {t('footer.dbTech')}
            </p>
            <p className="text-[11px] leading-relaxed text-stone-400">
              • {t('footer.mockTech')}
            </p>
          </div>
        </div>

        <div className="pt-8 border-t border-stone-800/80 text-center text-xs text-stone-500 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>{t('footer.copyright')}</span>
          <span className="text-stone-400 font-mono text-[11px]">
            {t('footer.platformSubtitle')}
          </span>
        </div>
      </div>
    </footer>
  );
};
