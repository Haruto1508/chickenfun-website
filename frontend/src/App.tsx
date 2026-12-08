import React, { useState } from 'react';
import { useStore } from './context/StoreContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { MobileBottomNav } from './components/common/MobileBottomNav';
import { CustomerView } from './components/customer/CustomerView';
import { AuthPage } from './components/customer/AuthPage';
import { POSTerminal } from './components/seller/POSTerminal';
import { POSHeader } from './components/seller/POSHeader';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminHeader } from './components/admin/AdminHeader';
import { AccountantDashboard } from './components/accountant/AccountantDashboard';
import { AccountantHeader } from './components/accountant/AccountantHeader';
import { NotificationToast } from './components/common/NotificationToast';
import { GoogleAuthModal } from './components/common/GoogleAuthModal';
import { PortalLoginGate } from './components/common/PortalLoginGate';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { canRoleAccessPortal, normalizeRole } from './utils/rbac';
import { useTranslation } from 'react-i18next';
import { Lock, ArrowLeft, LogOut } from 'lucide-react';

export const AppContent: React.FC = () => {
  const { t } = useTranslation();
  const { role, customerView, currentUser, setRole, logout } = useStore();
  const [isAccountantMobileSidebarOpen, setIsAccountantMobileSidebarOpen] = useState(false);

  // Standalone Cashier / POS Screen: Requires SELLER account
  if (role === 'seller') {
    if (!canRoleAccessPortal(currentUser?.role, 'seller', Boolean(currentUser))) {
      return (
        <>
          <PortalLoginGate requiredPortal="seller" />
          <NotificationToast />
        </>
      );
    }
    return (
      <div className="h-screen h-[100dvh] flex flex-col bg-[#F5F2EB] text-[#1F1D1A] overflow-hidden">
        <POSHeader />
        <main className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <ErrorBoundary>
            <POSTerminal />
          </ErrorBoundary>
        </main>
        <NotificationToast />
      </div>
    );
  }

  // Standalone Admin Screen: Requires ADMIN account
  if (role === 'admin') {
    if (!canRoleAccessPortal(currentUser?.role, 'admin', Boolean(currentUser))) {
      return (
        <>
          <PortalLoginGate requiredPortal="admin" />
          <NotificationToast />
        </>
      );
    }
    return (
      <div className="min-h-screen flex flex-col bg-[#F8F9FA] text-[#1F1D1A]">
        <AdminHeader />
        <main className="flex-1">
          <ErrorBoundary>
            <AdminDashboard />
          </ErrorBoundary>
        </main>
        <NotificationToast />
      </div>
    );
  }

  // Standalone Accountant / Finance Screen: Requires ACCOUNTANT account
  if (role === 'accountant') {
    if (!canRoleAccessPortal(currentUser?.role, 'accountant', Boolean(currentUser))) {
      return (
        <>
          <PortalLoginGate requiredPortal="accountant" />
          <NotificationToast />
        </>
      );
    }
    return (
      <div className="min-h-screen flex flex-col bg-[#F8F9FA] text-[#1F1D1A]">
        <AccountantHeader onOpenMobileSidebar={() => setIsAccountantMobileSidebarOpen(true)} />
        <main className="flex-1 flex">
          <ErrorBoundary>
            <AccountantDashboard
              isMobileSidebarOpen={isAccountantMobileSidebarOpen}
              onCloseMobileSidebar={() => setIsAccountantMobileSidebarOpen(false)}
            />
          </ErrorBoundary>
        </main>
        <NotificationToast />
      </div>
    );
  }

  // Block non-ADMIN internal staff roles (SELLER, ACCOUNTANT) from viewing Customer pages
  if (!canRoleAccessPortal(currentUser?.role, 'customer', Boolean(currentUser))) {
    const normRole = normalizeRole(currentUser?.role);
    const ownPortal: 'seller' | 'accountant' = normRole === 'ACCOUNTANT' ? 'accountant' : 'seller';
    const ownPortalLabel = normRole === 'ACCOUNTANT' ? t('nav.roleAccountant') : t('nav.roleSeller');

    return (
      <div className="min-h-screen min-h-[100dvh] bg-[#FAF7F2] flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-stone-200 p-7 sm:p-8 text-center space-y-5">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-red-50 border border-red-200 text-red-600 flex items-center justify-center">
            <Lock className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-black text-stone-900">
              {t('portalAuth.customerBlockedTitle')}
            </h1>
            <p className="text-sm text-stone-600 leading-relaxed">
              {t('portalAuth.customerBlockedDesc', { role: normRole })}
            </p>
          </div>
          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={() => setRole(ownPortal)}
              className="cursor-pointer w-full py-3 px-4 rounded-xl bg-[#D9383A] hover:bg-[#c42f31] text-white font-black text-sm shadow-md transition flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t('portalAuth.returnOwnPortal', { role: ownPortalLabel })}</span>
            </button>
            <button
              type="button"
              onClick={logout}
              className="cursor-pointer w-full py-2.5 px-4 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs transition flex items-center justify-center gap-2"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t('portalAuth.logoutToBrowseCustomer')}</span>
            </button>
          </div>
        </div>
        <NotificationToast />
      </div>
    );
  }

  // Standalone Login / Register Screen: Completely separate page, ZERO customer header/footer/mobile nav
  if (role === 'customer' && (customerView === 'login' || customerView === 'register')) {
    return (
      <div className="min-h-screen min-h-[100dvh] flex flex-col bg-[#FAF7F2]">
        <main className="flex-1 flex flex-col">
          <ErrorBoundary>
            <AuthPage initialMode={customerView === 'register' ? 'register' : 'login'} />
          </ErrorBoundary>
        </main>
        <NotificationToast />
      </div>
    );
  }

  // Customer Dedicated View: Includes Customer Navbar, Footer, MobileBottomNav & Auth modal
  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7]">
      <Navbar />

      <main className="flex-1 pb-16 md:pb-0">
        <ErrorBoundary>
          <CustomerView />
        </ErrorBoundary>
      </main>

      <Footer />
      <MobileBottomNav />
      <NotificationToast />

      {/* Google Authentication Dialog */}
      <GoogleAuthModal />
    </div>
  );
};

export default function App() {
  return <AppContent />;
}
