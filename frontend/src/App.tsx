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
import { ErrorBoundary } from './components/common/ErrorBoundary';

export const AppContent: React.FC = () => {
  const { role, customerView } = useStore();
  const [isAccountantMobileSidebarOpen, setIsAccountantMobileSidebarOpen] = useState(false);

  // Standalone Cashier / POS Screen: Completely separated, zero customer header/footer, 100% viewport height with internal scroll
  if (role === 'seller') {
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

  // Standalone Admin Screen: Completely separated, zero customer header/footer
  if (role === 'admin') {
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

  // Standalone Accountant / Finance Screen: Completely separated, zero customer header/footer
  if (role === 'accountant') {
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
