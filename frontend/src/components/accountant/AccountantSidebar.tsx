import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  TrendingUp,
  Wallet,
  ArrowLeftRight,
  FileSpreadsheet,
  QrCode,
  RefreshCw,
  Download,
  ShieldCheck,
  CreditCard,
  Store,
  PanelLeftClose,
  PanelLeftOpen,
  X
} from 'lucide-react';
import { AppRole } from '../../types';

export type AccountantTab = 'overview' | 'expenses' | 'trading' | 'orders' | 'sepay';

interface AccountantSidebarProps {
  activeTab: AccountantTab;
  onSelectTab: (tab: AccountantTab) => void;
  counts: {
    expenses: number;
    trading: number;
    orders: number;
    sepay: number;
  };
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  onExportCsv: () => void;
  onSwitchRole: (role: AppRole) => void;
}

export const AccountantSidebar: React.FC<AccountantSidebarProps> = ({
  activeTab,
  onSelectTab,
  counts,
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
  onRefresh,
  isRefreshing,
  onExportCsv,
  onSwitchRole
}) => {
  const { t } = useTranslation();

  const navItems: Array<{
    key: AccountantTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    {
      key: 'overview',
      label: t('accountant.sidebarNavOverview'),
      icon: <TrendingUp className="w-4 h-4 shrink-0" />
    },
    {
      key: 'expenses',
      label: t('accountant.sidebarNavExpenses'),
      icon: <Wallet className="w-4 h-4 shrink-0" />,
      badge: counts.expenses
    },
    {
      key: 'trading',
      label: t('accountant.sidebarNavTrading'),
      icon: <ArrowLeftRight className="w-4 h-4 shrink-0" />,
      badge: counts.trading
    },
    {
      key: 'orders',
      label: t('accountant.sidebarNavOrders'),
      icon: <FileSpreadsheet className="w-4 h-4 shrink-0" />,
      badge: counts.orders
    },
    {
      key: 'sepay',
      label: t('accountant.sidebarNavSepay'),
      icon: <QrCode className="w-4 h-4 shrink-0" />,
      badge: counts.sepay
    }
  ];

  const renderSidebarBody = (mobileMode: boolean) => {
    const collapsed = !mobileMode && isCollapsed;
    return (
      <div className="flex flex-col h-full justify-between p-3 select-none">
        <div className="space-y-5">
          {/* Collapse / Mobile Close Header */}
          <div className="flex items-center justify-between px-1">
            {!collapsed && (
              <span className="text-[10px] font-black uppercase tracking-wider text-stone-400">
                {t('accountant.sidebarGroupMain')}
              </span>
            )}
            {mobileMode ? (
              <button
                type="button"
                onClick={onCloseMobile}
                className="cursor-pointer p-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-600 ml-auto"
                aria-label={t('admin.cancel')}
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onToggleCollapse}
                className="cursor-pointer p-1.5 rounded-xl hover:bg-stone-100 text-stone-500 ml-auto transition"
                title={collapsed ? t('accountant.sidebarExpand') : t('accountant.sidebarCollapse')}
              >
                {collapsed ? (
                  <PanelLeftOpen className="w-4 h-4" />
                ) : (
                  <PanelLeftClose className="w-4 h-4" />
                )}
              </button>
            )}
          </div>

          {/* Primary Accountant Modules */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    onSelectTab(item.key);
                    if (mobileMode) onCloseMobile();
                  }}
                  title={collapsed ? item.label : undefined}
                  className={`cursor-pointer w-full flex items-center ${
                    collapsed ? 'justify-center px-2' : 'justify-between px-3'
                  } py-2.5 rounded-xl text-xs font-bold transition ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-stone-700 hover:bg-[#FAF7F2] hover:text-stone-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {item.icon}
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </div>
                  {!collapsed && item.badge !== undefined && (
                    <span
                      className={`text-[10px] font-mono font-black px-2 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-stone-100 text-stone-600'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Quick Actions */}
          <div className="pt-4 border-t border-stone-100 space-y-1.5">
            {!collapsed && (
              <div className="px-1 text-[10px] font-black uppercase tracking-wider text-stone-400">
                {t('accountant.sidebarGroupActions')}
              </div>
            )}
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              title={collapsed ? t('accountant.refreshBtn') : undefined}
              className={`cursor-pointer w-full flex items-center ${
                collapsed ? 'justify-center px-2' : 'gap-2.5 px-3'
              } py-2 rounded-xl text-xs font-bold text-stone-700 hover:bg-stone-100 transition disabled:opacity-60`}
            >
              <RefreshCw
                className={`w-4 h-4 text-emerald-600 shrink-0 ${
                  isRefreshing ? 'animate-spin' : ''
                }`}
              />
              {!collapsed && <span className="truncate">{t('accountant.refreshBtn')}</span>}
            </button>

            <button
              type="button"
              onClick={onExportCsv}
              title={collapsed ? t('accountant.exportCsvBtn', { count: counts.orders }) : undefined}
              className={`cursor-pointer w-full flex items-center ${
                collapsed ? 'justify-center px-2' : 'gap-2.5 px-3'
              } py-2 rounded-xl text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition`}
            >
              <Download className="w-4 h-4 shrink-0" />
              {!collapsed && (
                <span className="truncate">
                  {t('accountant.exportCsvBtn', { count: counts.orders })}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Bottom Portal Switcher */}
        <div className="pt-4 mt-4 border-t border-stone-100 space-y-1">
          {!collapsed && (
            <div className="px-1 pb-1 text-[10px] font-black uppercase tracking-wider text-stone-400">
              {t('accountant.sidebarGroupPortals')}
            </div>
          )}

          <button
            type="button"
            onClick={() => onSwitchRole('admin')}
            title={collapsed ? t('accountant.switchAdmin') : undefined}
            className={`cursor-pointer w-full flex items-center ${
              collapsed ? 'justify-center px-2' : 'gap-2.5 px-3'
            } py-2 rounded-xl text-xs font-bold text-stone-600 hover:bg-stone-100 hover:text-stone-900 transition`}
          >
            <ShieldCheck className="w-4 h-4 text-red-500 shrink-0" />
            {!collapsed && <span className="truncate">{t('nav.roleAdmin')}</span>}
          </button>

          <button
            type="button"
            onClick={() => onSwitchRole('seller')}
            title={collapsed ? t('accountant.switchPos') : undefined}
            className={`cursor-pointer w-full flex items-center ${
              collapsed ? 'justify-center px-2' : 'gap-2.5 px-3'
            } py-2 rounded-xl text-xs font-bold text-stone-600 hover:bg-stone-100 hover:text-stone-900 transition`}
          >
            <CreditCard className="w-4 h-4 text-amber-500 shrink-0" />
            {!collapsed && <span className="truncate">{t('nav.roleSeller')}</span>}
          </button>

          <button
            type="button"
            onClick={() => onSwitchRole('customer')}
            title={collapsed ? t('accountant.switchCustomer') : undefined}
            className={`cursor-pointer w-full flex items-center ${
              collapsed ? 'justify-center px-2' : 'gap-2.5 px-3'
            } py-2 rounded-xl text-xs font-bold text-stone-600 hover:bg-stone-100 hover:text-stone-900 transition`}
          >
            <Store className="w-4 h-4 text-emerald-600 shrink-0" />
            {!collapsed && <span className="truncate">{t('nav.roleCustomer')}</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 bg-white border-r border-[#EFE9DE] sticky top-16 h-[calc(100vh-4rem)] transition-all duration-200 ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {renderSidebarBody(false)}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-stone-900/50 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            {renderSidebarBody(true)}
          </aside>
        </div>
      )}
    </>
  );
};
