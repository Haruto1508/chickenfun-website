import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ShieldCheck,
  CreditCard,
  FileSpreadsheet,
  Mail,
  Lock,
  LogOut,
  AlertCircle,
  Loader2,
  Eye,
  EyeOff,
  Sparkles
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { normalizeRole } from '../../utils/rbac';

interface PortalLoginGateProps {
  requiredPortal: 'admin' | 'seller' | 'accountant';
}

const PORTAL_META: Record<
  'admin' | 'seller' | 'accountant',
  {
    requiredRole: 'ADMIN' | 'SELLER' | 'ACCOUNTANT';
    titleKey: string;
    roleNameKey: string;
    demoEmail: string;
    demoPass: string;
    gradient: string;
    badgeBg: string;
    buttonBg: string;
  }
> = {
  admin: {
    requiredRole: 'ADMIN',
    titleKey: 'portalAuth.loginTitleAdmin',
    roleNameKey: 'nav.roleAdmin',
    demoEmail: 'admin@chickenfun.vn',
    demoPass: 'Admin@123',
    gradient: 'from-red-600 to-rose-700',
    badgeBg: 'bg-red-50 text-red-700 border-red-200',
    buttonBg: 'bg-[#D9383A] hover:bg-[#c42f31]'
  },
  seller: {
    requiredRole: 'SELLER',
    titleKey: 'portalAuth.loginTitleSeller',
    roleNameKey: 'nav.roleSeller',
    demoEmail: 'seller@chickenfun.vn',
    demoPass: 'Seller@123',
    gradient: 'from-amber-500 to-orange-600',
    badgeBg: 'bg-amber-50 text-amber-800 border-amber-200',
    buttonBg: 'bg-amber-600 hover:bg-amber-700'
  },
  accountant: {
    requiredRole: 'ACCOUNTANT',
    titleKey: 'portalAuth.loginTitleAccountant',
    roleNameKey: 'nav.roleAccountant',
    demoEmail: 'accountant@chickenfun.vn',
    demoPass: 'Accountant@123',
    gradient: 'from-emerald-600 to-teal-700',
    badgeBg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    buttonBg: 'bg-emerald-600 hover:bg-emerald-700'
  }
};

export const PortalLoginGate: React.FC<PortalLoginGateProps> = ({ requiredPortal }) => {
  const { t } = useTranslation();
  const { currentUser, loginStaff, logout } = useStore();
  const meta = PORTAL_META[requiredPortal];

  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const renderIcon = () => {
    if (requiredPortal === 'admin') return <ShieldCheck className="w-7 h-7 text-white" />;
    if (requiredPortal === 'seller') return <CreditCard className="w-7 h-7 text-white" />;
    return <FileSpreadsheet className="w-7 h-7 text-white" />;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.trim() || !password) {
      setErrorMsg(t('portalAuth.missingCredentials'));
      return;
    }

    setIsSubmitting(true);
    try {
      await loginStaff(email.trim(), password, meta.requiredRole);
    } catch (err: any) {
      setErrorMsg(err?.message || t('portalAuth.authErrorFallback'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFillDemo = () => {
    setEmail(meta.demoEmail);
    setPassword(meta.demoPass);
    setErrorMsg(null);
  };

  const roleLabel = t(meta.roleNameKey);

  return (
    <div className="min-h-screen min-h-[100dvh] bg-[#FAF7F2] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-stone-200 overflow-hidden">
        {/* Header */}
        <div className={`bg-gradient-to-br ${meta.gradient} p-6 sm:p-8 text-white text-center space-y-3`}>
          <div className="w-14 h-14 mx-auto rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shadow-lg">
            {renderIcon()}
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight">
            {t(meta.titleKey)}
          </h1>
          <p className="text-xs sm:text-sm text-white/90 font-medium leading-relaxed">
            {t('portalAuth.loginSubtitle', { role: roleLabel })}
          </p>
        </div>

        <div className="p-6 sm:p-8 space-y-5">
          {/* Active Wrong-Role User Notice */}
          {currentUser && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-900 space-y-1">
                  <div className="font-bold">{t('portalAuth.wrongRoleWarningTitle')}</div>
                  <p className="leading-relaxed text-amber-800">
                    {t('portalAuth.wrongRoleWarningDesc', {
                      email: currentUser.email,
                      currentRole: normalizeRole(currentUser.role),
                      requiredRole: meta.requiredRole
                    })}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={logout}
                className="cursor-pointer w-full py-2 px-3 rounded-xl bg-white hover:bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold flex items-center justify-center gap-1.5 transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t('portalAuth.switchAndLogout')}</span>
              </button>
            </div>
          )}

          {/* Error Banner */}
          {errorMsg && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 flex items-start gap-2.5 text-xs text-red-700 font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-stone-700">
                {t('portalAuth.emailLabel')}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('portalAuth.emailPlaceholder')}
                  autoComplete="username"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:border-stone-400 focus:outline-none text-sm font-medium text-stone-900 transition"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-stone-700">
                {t('portalAuth.passwordLabel')}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t('portalAuth.passwordPlaceholder')}
                  autoComplete="current-password"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:border-stone-400 focus:outline-none text-sm font-medium text-stone-900 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="cursor-pointer absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-1"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`cursor-pointer w-full py-3 px-4 rounded-xl text-white font-black text-sm shadow-md transition flex items-center justify-center gap-2 disabled:opacity-60 ${meta.buttonBg}`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t('portalAuth.submittingBtn')}</span>
                </>
              ) : (
                <span>{t('portalAuth.submitBtn')}</span>
              )}
            </button>
          </form>

          {/* Demo Hint */}
          <div className={`rounded-2xl border p-3.5 space-y-2 ${meta.badgeBg}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                {t('portalAuth.demoAccountHint', { role: meta.requiredRole })}
              </span>
              <button
                type="button"
                onClick={handleFillDemo}
                className="cursor-pointer text-[11px] font-bold underline hover:opacity-80"
              >
                {t('portalAuth.fillDemoBtn')}
              </button>
            </div>
            <div className="text-xs font-mono space-y-0.5 opacity-90">
              <div>Email: {meta.demoEmail}</div>
              <div>Pass: {meta.demoPass}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
