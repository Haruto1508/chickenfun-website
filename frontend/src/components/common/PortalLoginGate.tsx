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
  Sparkles,
  UserCheck,
  KeyRound,
  Globe,
  ChevronDown
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { LanguageCode } from '../../types';
import { normalizeRole } from '../../utils/rbac';

interface PortalLoginGateProps {
  requiredPortal: 'admin' | 'seller' | 'accountant';
}

const PORTAL_META: Record<
  'admin' | 'seller' | 'accountant',
  {
    requiredRole: 'ADMIN' | 'SELLER' | 'ACCOUNTANT';
    titleKey: string;
    taglineKey: string;
    descKey: string;
    roleNameKey: string;
    demoEmail: string;
    demoPass: string;
  }
> = {
  admin: {
    requiredRole: 'ADMIN',
    titleKey: 'portalAuth.loginTitleAdmin',
    taglineKey: 'portalAuth.brandTaglineAdmin',
    descKey: 'portalAuth.leftDescAdmin',
    roleNameKey: 'nav.roleAdmin',
    demoEmail: 'admin@chickenfun.vn',
    demoPass: 'Admin@123'
  },
  seller: {
    requiredRole: 'SELLER',
    titleKey: 'portalAuth.loginTitleSeller',
    taglineKey: 'portalAuth.brandTaglineSeller',
    descKey: 'portalAuth.leftDescSeller',
    roleNameKey: 'nav.roleSeller',
    demoEmail: 'seller@chickenfun.vn',
    demoPass: 'Seller@123'
  },
  accountant: {
    requiredRole: 'ACCOUNTANT',
    titleKey: 'portalAuth.loginTitleAccountant',
    taglineKey: 'portalAuth.brandTaglineAccountant',
    descKey: 'portalAuth.leftDescAccountant',
    roleNameKey: 'nav.roleAccountant',
    demoEmail: 'accountant@chickenfun.vn',
    demoPass: 'Accountant@123'
  }
};

export const PortalLoginGate: React.FC<PortalLoginGateProps> = ({ requiredPortal }) => {
  const { t } = useTranslation();
  const { currentUser, loginStaff, logout, language, setLanguage } = useStore();
  const meta = PORTAL_META[requiredPortal];

  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState<boolean>(false);

  const languages: { code: LanguageCode; label: string }[] = [
    { code: 'vi', label: 'Tiếng Việt' },
    { code: 'en', label: 'English' },
    { code: 'ko', label: '한국어' }
  ];

  const renderPortalIcon = () => {
    if (requiredPortal === 'admin') return <ShieldCheck className="w-4 h-4" />;
    if (requiredPortal === 'seller') return <CreditCard className="w-4 h-4" />;
    return <FileSpreadsheet className="w-4 h-4" />;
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
    <div className="min-h-screen min-h-[100dvh] flex flex-col justify-between bg-[#FAF7F2] py-6 sm:py-8 px-4 sm:px-6 lg:px-8 animate-in fade-in duration-300">
      {/* Top Header Row matching AuthPage */}
      <div className="max-w-6xl w-full mx-auto flex items-center justify-between pb-4 sm:pb-6 border-b border-stone-200/70">
        <div className="flex items-center gap-2.5 sm:gap-3 select-none text-left">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#D9383A] text-white flex items-center justify-center font-black text-sm tracking-wider shadow-sm">
            CF
          </div>
          <div>
            <span className="font-brand font-black text-lg sm:text-2xl tracking-tight text-stone-900 block leading-none">
              CHICKEN<span className="text-[#D9383A]">FUN</span>
            </span>
            <span className="text-[9px] font-bold text-stone-400 uppercase tracking-widest leading-none mt-1 block">
              {t(meta.taglineKey)}
            </span>
          </div>
        </div>

        {/* Language Switcher Pill */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
            className="cursor-pointer inline-flex items-center gap-2 text-xs font-bold text-stone-700 hover:text-stone-900 bg-white hover:bg-stone-50 border border-stone-200 hover:border-stone-300 px-3.5 py-2 rounded-xl shadow-2xs transition"
          >
            <Globe className="w-4 h-4 text-[#D9383A]" />
            <span className="uppercase">{language}</span>
            <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
          </button>

          {isLangMenuOpen && (
            <div className="absolute right-0 mt-2 w-36 bg-white border border-stone-200 rounded-xl shadow-xl py-1 z-50 animate-in fade-in">
              {languages.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => {
                    setLanguage(l.code);
                    setIsLangMenuOpen(false);
                  }}
                  className={`cursor-pointer w-full text-left px-3 py-1.5 text-xs font-medium transition ${
                    language === l.code
                      ? 'bg-[#D9383A] text-white font-bold'
                      : 'text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main 12-Column Auth Container matching AuthPage */}
      <div className="max-w-6xl w-full mx-auto my-auto py-4 sm:py-6">
        <div className="bg-white rounded-3xl sm:rounded-[2.5rem] shadow-xl border border-stone-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[600px]">
          {/* LEFT COLUMN: BRANDING & PORTAL SECURITY INFO (5 cols on lg) */}
          <div className="lg:col-span-5 bg-gradient-to-br from-[#FAF7F2] via-[#FFF5F5] to-amber-50/40 p-8 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-stone-200/70">
            <div className="space-y-6">
              {/* Brand Emblem */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#D9383A] text-white flex items-center justify-center font-black text-sm tracking-wider shadow-sm">
                  CF
                </div>
                <div>
                  <span className="font-brand font-black text-xl tracking-tight text-stone-900 block leading-tight">
                    CHICKEN<span className="text-[#D9383A]">FUN</span>
                  </span>
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">
                    {t(meta.taglineKey)}
                  </span>
                </div>
              </div>

              {/* Badge, Headline & Description */}
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black bg-red-100/80 text-[#D9383A] border border-red-200">
                  {renderPortalIcon()}
                  <span>{t('portalAuth.leftBadge')}</span>
                </span>
                <h1 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight leading-tight">
                  {t('portalAuth.leftHeadlinePrefix')}{' '}
                  <span className="text-[#D9383A]">{roleLabel}</span>
                </h1>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-medium">
                  {t(meta.descKey)}
                </p>
              </div>

              {/* 3 Highlight Cards matching AuthPage */}
              <div className="space-y-3 pt-2">
                <div className="flex items-start gap-3 bg-white/80 p-3.5 rounded-2xl border border-stone-200/60 shadow-2xs">
                  <div className="w-8 h-8 rounded-xl bg-red-50 text-[#D9383A] flex items-center justify-center shrink-0 border border-red-200/60">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-stone-900">
                      {t('portalAuth.perk1Title')}
                    </h4>
                    <p className="text-[11px] text-stone-500 leading-relaxed">
                      {t('portalAuth.perk1Desc')}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 bg-white/80 p-3.5 rounded-2xl border border-stone-200/60 shadow-2xs">
                  <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-200/60">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-stone-900">
                      {t('portalAuth.perk2Title')}
                    </h4>
                    <p className="text-[11px] text-stone-500 leading-relaxed">
                      {t('portalAuth.perk2Desc')}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 bg-white/80 p-3.5 rounded-2xl border border-stone-200/60 shadow-2xs">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-200/60">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-stone-900">
                      {t('portalAuth.perk3Title')}
                    </h4>
                    <p className="text-[11px] text-stone-500 leading-relaxed">
                      {t('portalAuth.perk3Desc')}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Security Note */}
            <div className="pt-6 border-t border-stone-200/60 flex items-center gap-2 text-[11px] text-stone-500 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{t('portalAuth.securityFooter')}</span>
            </div>
          </div>

          {/* RIGHT COLUMN: AUTHENTICATION FORM (7 cols on lg) */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between">
            <div className="space-y-6 max-w-md mx-auto w-full my-auto">
              {/* Header Bar */}
              <div className="flex items-center justify-between border-b border-stone-200/80 pb-4">
                <div className="space-y-0.5">
                  <h2 className="text-lg sm:text-xl font-black text-stone-900 tracking-tight">
                    {t(meta.titleKey)}
                  </h2>
                  <p className="text-xs text-stone-500 font-medium">
                    {t('portalAuth.loginSubtitle', { role: roleLabel })}
                  </p>
                </div>
                <span className="text-[11px] font-black text-[#D9383A] bg-red-50 border border-red-200 px-2.5 py-1 rounded-xl shrink-0">
                  {meta.requiredRole}
                </span>
              </div>

              {/* Active Wrong-Role User Notice */}
              {currentUser && (
                <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl space-y-2.5 animate-in fade-in">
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
                <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-2xl flex items-start gap-2.5 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                  <span className="leading-snug font-medium">{errorMsg}</span>
                </div>
              )}

              {/* Login Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-700 block">
                    {t('portalAuth.emailLabel')} <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t('portalAuth.emailPlaceholder')}
                      autoComplete="username"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-stone-300 text-xs sm:text-sm font-semibold text-stone-900 placeholder:text-stone-400 focus:border-[#D9383A] focus:outline-none focus:ring-2 focus:ring-red-100 transition bg-white"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-700 block">
                    {t('portalAuth.passwordLabel')} <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t('portalAuth.passwordPlaceholder')}
                      autoComplete="current-password"
                      className="w-full pl-10 pr-10 py-3 rounded-xl border border-stone-300 text-xs sm:text-sm font-semibold text-stone-900 placeholder:text-stone-400 focus:border-[#D9383A] focus:outline-none focus:ring-2 focus:ring-red-100 transition bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="cursor-pointer absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 p-1"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="cursor-pointer w-full py-3.5 bg-[#D9383A] hover:bg-[#c42f31] disabled:bg-stone-300 disabled:cursor-not-allowed text-white font-black text-sm rounded-xl transition shadow-sm flex items-center justify-center gap-2 active:scale-98"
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

              {/* Demo Credentials Box */}
              <div className="bg-amber-50/70 p-3.5 rounded-2xl border border-amber-200/70 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-black uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    {t('portalAuth.demoAccountHint', { role: meta.requiredRole })}
                  </span>
                  <button
                    type="button"
                    onClick={handleFillDemo}
                    className="cursor-pointer text-[11px] font-bold text-[#D9383A] hover:underline"
                  >
                    {t('portalAuth.fillDemoBtn')}
                  </button>
                </div>
                <div className="text-xs font-mono text-stone-700 space-y-0.5">
                  <div>Email: {meta.demoEmail}</div>
                  <div>Pass: {meta.demoPass}</div>
                </div>
              </div>
            </div>

            {/* Right Column Bottom Notice matching AuthPage */}
            <div className="pt-6 border-t border-stone-200/80 text-center text-xs text-stone-500 font-medium">
              {t('portalAuth.roleNoticeHint')}
            </div>
          </div>
        </div>
      </div>

      {/* Standalone Minimalist Footer matching AuthPage */}
      <div className="max-w-6xl w-full mx-auto pt-6 text-center text-xs text-stone-600 space-y-1">
        <p className="font-medium text-stone-600">{t('portalAuth.footerBrand')}</p>
        <div className="flex items-center justify-center gap-4 text-[11px] text-stone-600">
          <span>{t('portalAuth.footerItem1')}</span>
          <span>•</span>
          <span>{t('portalAuth.footerItem2')}</span>
          <span>•</span>
          <span>{t('portalAuth.footerItem3')}</span>
        </div>
      </div>
    </div>
  );
};
