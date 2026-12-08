import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  X,
  Sparkles,
  ShieldCheck,
  Phone,
  Mail,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Lock,
  User as UserIcon,
  Zap
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { INITIAL_USERS } from '../../mock/mockData';
import { GoogleSignInButton } from './GoogleSignInButton';

type AuthTab = 'phone' | 'google';
type PhoneStep = 'input_phone' | 'verify_otp';

export const GoogleAuthModal: React.FC = () => {
  const { t } = useTranslation();
  const {
    isAuthModalOpen,
    setIsAuthModalOpen,
    loginWithGoogle,
    sendPhoneOtp,
    loginWithPhoneOtp
  } = useStore();

  const [activeTab, setActiveTab] = useState<AuthTab>('phone');

  // Phone + OTP State
  const [phoneStep, setPhoneStep] = useState<PhoneStep>('input_phone');
  const [phone, setPhone] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [otp, setOtp] = useState<string>('');
  const [debugOtp, setDebugOtp] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Anti-Spam Cooldown & Expiration Timer
  const [cooldown, setCooldown] = useState<number>(0);
  const [attemptsLeft, setAttemptsLeft] = useState<number>(5);
  const otpInputRef = useRef<HTMLInputElement | null>(null);

  // Custom Google Email State
  const [customEmail, setCustomEmail] = useState<string>('');
  const [googleName, setGoogleName] = useState<string>('');
  const googleEmailInputRef = useRef<HTMLInputElement | null>(null);

  // Handle 1s tick countdown for OTP cooldown anti-spam
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  // Focus OTP input when transitioning to OTP step
  useEffect(() => {
    if (phoneStep === 'verify_otp' && otpInputRef.current) {
      otpInputRef.current.focus();
    }
  }, [phoneStep]);

  // Reset modal state when closed
  useEffect(() => {
    if (!isAuthModalOpen) {
      setPhoneStep('input_phone');
      setOtp('');
      setErrorMessage(null);
      setSuccessMessage(null);
      setDebugOtp(null);
    }
  }, [isAuthModalOpen]);

  const handleGoogleCredential = useCallback(
    async (idToken: string) => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        await loginWithGoogle('', undefined, undefined, { idToken, mode: 'GENERAL' });
      } catch (err: any) {
        setErrorMessage(err?.message || t('googleAuth.tokenError'));
      } finally {
        setIsLoading(false);
      }
    },
    [loginWithGoogle, t]
  );

  if (!isAuthModalOpen) return null;

  // Validate Vietnamese mobile format: 10 digits starting with 03, 05, 07, 08, 09
  const cleanPhone = phone.replace(/[^0-9+]/g, '').replace(/^\+84/, '0').replace(/^84/, '0');
  const isPhoneValid = /^0[35789][0-9]{8}$/.test(cleanPhone);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    // Allow numbers, spaces, plus
    const filtered = raw.replace(/[^0-9+\s]/g, '');
    setPhone(filtered);
    setErrorMessage(null);
  };

  // Step 1: Send OTP with anti-spam check
  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!cleanPhone) {
      setErrorMessage('Vui lòng nhập số điện thoại');
      return;
    }
    if (!isPhoneValid) {
      setErrorMessage('Số điện thoại không hợp lệ. Vui lòng nhập số điện thoại Việt Nam gồm 10 chữ số (03, 05, 07, 08, 09)');
      return;
    }
    if (cooldown > 0) {
      setErrorMessage(`Vui lòng chờ ${cooldown}s trước khi gửi lại mã OTP`);
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const res = await sendPhoneOtp(cleanPhone, name.trim() || undefined);
      setCooldown(res.cooldownSeconds || 60);
      setAttemptsLeft(5);
      setPhoneStep('verify_otp');
      setOtp('');
      if (res.debugOtp) {
        setDebugOtp(res.debugOtp);
      }
      setSuccessMessage(`Đã gửi mã xác thực gồm 6 chữ số tới số điện thoại ${cleanPhone}`);
    } catch (err: any) {
      setErrorMessage(err.message || 'Không thể gửi mã OTP. Vui lòng thử lại sau.');
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanOtp = otp.trim();
    if (cleanOtp.length !== 6) {
      setErrorMessage('Mã OTP phải gồm đầy đủ 6 chữ số');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await loginWithPhoneOtp(cleanPhone, cleanOtp, name.trim() || undefined);
      if (!res.success) {
        setErrorMessage(res.message || 'Mã OTP không chính xác. Vui lòng thử lại');
        setAttemptsLeft((prev) => Math.max(0, prev - 1));
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Xác thực OTP thất bại. Vui lòng kiểm tra lại');
      setAttemptsLeft((prev) => Math.max(0, prev - 1));
    } finally {
      setIsLoading(false);
    }
  };

  // Quick fill debug OTP for testing
  const handleQuickFillDebugOtp = () => {
    if (debugOtp) {
      setOtp(debugOtp);
      setErrorMessage(null);
    }
  };

  // Google Email Submit
  const handleCustomGoogleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = customEmail.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMessage(t('googleAuth.emailInvalid'));
      return;
    }
    setIsLoading(true);
    setErrorMessage(null);
    try {
      await loginWithGoogle(trimmedEmail, googleName.trim() || undefined, undefined, {
        mode: 'GENERAL'
      });
      setCustomEmail('');
      setGoogleName('');
    } catch (err: any) {
      setErrorMessage(err?.message || t('portalAuth.authErrorFallback'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white w-full max-w-md rounded-[2rem] shadow-2xl overflow-hidden border border-amber-100 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#D9383A] to-[#E55353] text-white p-5 flex items-center justify-between shrink-0 shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/20 border border-white/30 flex items-center justify-center font-black text-xs tracking-wider text-white">
              CF
            </div>
            <div>
              <h2 className="font-extrabold text-base tracking-tight leading-tight">
                Đăng Nhập / Đăng Ký
              </h2>
              <p className="text-[11px] text-white/80 font-medium leading-none mt-0.5">
                Nhận ngay 5,000 điểm thưởng khi đăng ký mới
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsAuthModalOpen(false)}
            className="cursor-pointer p-1.5 bg-white/10 hover:bg-white/20 rounded-xl text-white transition active:scale-95"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher: Phone (OTP) vs Google */}
        <div className="p-3 bg-stone-50 border-b border-stone-200/70 shrink-0">
          <div className="grid grid-cols-2 gap-1.5 bg-stone-200/60 p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => {
                setActiveTab('phone');
                setErrorMessage(null);
              }}
              className={`cursor-pointer py-2 px-3 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 ${
                activeTab === 'phone'
                  ? 'bg-white text-[#D9383A] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Số điện thoại (OTP)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('google');
                setErrorMessage(null);
              }}
              className={`cursor-pointer py-2 px-3 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 ${
                activeTab === 'google'
                  ? 'bg-white text-[#D9383A] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Google Account</span>
            </button>
          </div>
        </div>

        {/* Modal Scrollable Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1">
          {/* TAB 1: PHONE + OTP AUTHENTICATION */}
          {activeTab === 'phone' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              {/* STEP 1: INPUT PHONE NUMBER */}
              {phoneStep === 'input_phone' && (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div className="text-center space-y-1">
                    <h3 className="font-black text-stone-900 text-sm">
                      Nhập số điện thoại để tiếp tục
                    </h3>
                    <p className="text-xs text-stone-500">
                      Hệ thống sẽ gửi mã xác thực OTP 6 chữ số để đăng nhập hoặc tạo tài khoản mới.
                    </p>
                  </div>

                  {/* Error Notification */}
                  {errorMessage && (
                    <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-start gap-2 animate-in fade-in">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                      <span className="leading-snug">{errorMessage}</span>
                    </div>
                  )}

                  {/* Phone Input with +84 Flag */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-stone-700 block">
                      Số điện thoại <span className="text-red-500">*</span>
                    </label>
                    <div className="flex rounded-xl border border-stone-300 focus-within:border-[#D9383A] focus-within:ring-2 focus-within:ring-red-100 transition overflow-hidden bg-white">
                      <div className="bg-stone-100 px-3 py-2.5 border-r border-stone-200 flex items-center gap-1.5 text-xs font-bold text-stone-700 select-none">
                        <span>🇻🇳</span>
                        <span>+84</span>
                      </div>
                      <input
                        type="tel"
                        required
                        autoFocus
                        value={phone}
                        onChange={handlePhoneChange}
                        placeholder="0912 345 678"
                        className="flex-1 px-3.5 py-2.5 text-xs font-bold text-stone-900 placeholder:text-stone-400 focus:outline-none"
                      />
                    </div>
                    {phone.trim() && (
                      <p className={`text-[11px] font-medium flex items-center gap-1 ${isPhoneValid ? 'text-emerald-600' : 'text-stone-400'}`}>
                        {isPhoneValid ? (
                          <>
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>Số điện thoại hợp lệ</span>
                          </>
                        ) : (
                          <span>Cần 10 chữ số bắt đầu bằng 03, 05, 07, 08 hoặc 09</span>
                        )}
                      </p>
                    )}
                  </div>

                  {/* Optional Full Name Input for New Customers */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-stone-700 flex items-center justify-between">
                      <span>Họ và tên</span>
                      <span className="text-[10px] text-stone-400 font-normal">Tùy chọn cho tài khoản mới</span>
                    </label>
                    <div className="relative">
                      <UserIcon className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Nguyễn Văn An"
                        className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-stone-300 text-xs font-semibold text-stone-900 placeholder:text-stone-400 focus:border-[#D9383A] focus:outline-none focus:ring-2 focus:ring-red-100 transition"
                      />
                    </div>
                  </div>

                  {/* Anti-Spam Notice */}
                  <div className="bg-amber-50/70 p-3 rounded-xl border border-amber-200/60 text-[11px] text-amber-950 flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      Mỗi mã OTP có hiệu lực trong <strong>5 phút</strong>. Hệ thống tự động giới hạn gửi lại mã sau <strong>60 giây</strong> để bảo vệ chống spam.
                    </p>
                  </div>

                  {/* Send OTP Submit Button */}
                  <button
                    type="submit"
                    disabled={isLoading || (cleanPhone.length > 0 && !isPhoneValid) || cooldown > 0}
                    className="cursor-pointer w-full py-3 bg-[#D9383A] hover:bg-[#c42f31] disabled:bg-stone-300 disabled:cursor-not-allowed text-white font-black text-xs rounded-xl transition shadow-sm flex items-center justify-center gap-2 active:scale-98"
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Đang gửi mã OTP...</span>
                      </>
                    ) : cooldown > 0 ? (
                      <span>Vui lòng chờ ({cooldown}s)</span>
                    ) : (
                      <>
                        <span>Gửi mã xác thực OTP</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}

              {/* STEP 2: VERIFY OTP */}
              {phoneStep === 'verify_otp' && (
                <form onSubmit={handleVerifyOtp} className="space-y-4 animate-in fade-in duration-200">
                  <div className="text-center space-y-1">
                    <h3 className="font-black text-stone-900 text-sm">
                      Xác thực mã OTP
                    </h3>
                    <p className="text-xs text-stone-500">
                      Mã gồm 6 chữ số đã được gửi tới số{' '}
                      <span className="font-bold text-stone-900">{cleanPhone}</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setPhoneStep('input_phone');
                        setErrorMessage(null);
                      }}
                      className="cursor-pointer text-[11px] font-bold text-[#D9383A] hover:underline"
                    >
                      Đổi số điện thoại khác
                    </button>
                  </div>

                  {/* Quick-fill Debug OTP banner in test mode */}
                  {debugOtp && (
                    <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl flex items-center justify-between text-xs text-amber-900 animate-in fade-in">
                      <div className="flex items-center gap-1.5 font-bold">
                        <Zap className="w-4 h-4 text-amber-600 fill-amber-500" />
                        <span>Mã OTP thử nghiệm: <span className="font-mono text-base font-black text-[#D9383A]">{debugOtp}</span></span>
                      </div>
                      <button
                        type="button"
                        onClick={handleQuickFillDebugOtp}
                        className="cursor-pointer px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-[10px] font-black transition active:scale-95"
                      >
                        Điền nhanh
                      </button>
                    </div>
                  )}

                  {/* Success Notice */}
                  {successMessage && !errorMessage && (
                    <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="leading-snug">{successMessage}</span>
                    </div>
                  )}

                  {/* Error Notification */}
                  {errorMessage && (
                    <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-start gap-2 animate-in fade-in">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                      <div className="space-y-0.5">
                        <p className="font-bold">{errorMessage}</p>
                        {attemptsLeft < 5 && attemptsLeft > 0 && (
                          <p className="text-[11px] text-red-600">Bạn còn {attemptsLeft} lần thử trước khi mã bị khóa.</p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* 6-Digit OTP Input */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-stone-700 block text-center">
                      Nhập mã 6 chữ số
                    </label>
                    <div className="relative max-w-xs mx-auto">
                      <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        ref={otpInputRef}
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        required
                        value={otp}
                        onChange={(e) => {
                          const val = e.target.value.replace(/[^0-9]/g, '');
                          setOtp(val);
                          setErrorMessage(null);
                        }}
                        placeholder="••••••"
                        className="w-full pl-9 pr-3 py-3 rounded-xl border-2 border-stone-300 focus:border-[#D9383A] text-center font-mono text-xl tracking-[0.5em] font-black text-stone-900 placeholder:text-stone-300 focus:outline-none focus:ring-4 focus:ring-red-100 transition"
                      />
                    </div>
                  </div>

                  {/* Resend OTP Anti-Spam Countdown */}
                  <div className="text-center text-xs">
                    {cooldown > 0 ? (
                      <p className="text-stone-500 font-medium">
                        Chưa nhận được mã? Gửi lại sau{' '}
                        <span className="font-mono font-black text-[#D9383A]">{cooldown}s</span>
                      </p>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSendOtp()}
                        className="cursor-pointer text-[#D9383A] hover:text-[#b32b2d] font-bold inline-flex items-center gap-1.5 transition underline hover:no-underline"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Gửi lại mã xác thực OTP mới</span>
                      </button>
                    )}
                  </div>

                  {/* Submit Verify Button */}
                  <button
                    type="submit"
                    disabled={isLoading || otp.trim().length !== 6}
                    className="cursor-pointer w-full py-3 bg-[#D9383A] hover:bg-[#c42f31] disabled:bg-stone-300 disabled:cursor-not-allowed text-white font-black text-xs rounded-xl transition shadow-sm flex items-center justify-center gap-2 active:scale-98"
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Đang xác thực OTP...</span>
                      </>
                    ) : (
                      <>
                        <span>Xác nhận & Đăng nhập</span>
                        <CheckCircle2 className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* TAB 2: GOOGLE AUTHENTICATION */}
          {activeTab === 'google' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <p className="text-xs text-stone-600 leading-relaxed text-center font-medium">
                {t('auth.loginSubtitle')}
              </p>

              {errorMessage && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-start gap-2 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                  <span className="leading-snug">{errorMessage}</span>
                </div>
              )}

              <GoogleSignInButton
                mode="login"
                onCredential={handleGoogleCredential}
                onError={(msg) => setErrorMessage(msg)}
                onFallbackClick={() => googleEmailInputRef.current?.focus()}
              />

              {/* Custom Google Email Form */}
              <form onSubmit={handleCustomGoogleSubmit} className="space-y-2">
                <input
                  type="text"
                  value={googleName}
                  onChange={(e) => setGoogleName(e.target.value)}
                  placeholder={t('googleAuth.namePlaceholder')}
                  className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:border-[#D9383A] focus:outline-none focus:ring-2 focus:ring-[#D9383A]/10 transition"
                />
                <div className="flex gap-2">
                  <input
                    ref={googleEmailInputRef}
                    type="email"
                    required
                    value={customEmail}
                    onChange={(e) => {
                      setCustomEmail(e.target.value);
                      setErrorMessage(null);
                    }}
                    placeholder="your.name@gmail.com"
                    className="flex-1 px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:border-[#D9383A] focus:outline-none focus:ring-2 focus:ring-[#D9383A]/10 transition"
                  />
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="cursor-pointer bg-[#D9383A] hover:bg-[#c42f31] disabled:bg-stone-300 text-white px-5 py-2.5 rounded-xl font-extrabold text-xs transition shadow-sm active:scale-95"
                  >
                    {t('auth.submitLogin')}
                  </button>
                </div>
              </form>

              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-stone-200" />
                <span className="shrink-0 mx-3 text-stone-400 text-[11px] uppercase font-bold tracking-wider">
                  {t('auth.chooseDemoAccount')}
                </span>
                <div className="flex-grow border-t border-stone-200" />
              </div>

              {/* Quick Demo Accounts */}
              <div className="space-y-2">
                {INITIAL_USERS.map((user) => (
                  <button
                    key={user.id}
                    type="button"
                    disabled={isLoading}
                    onClick={async () => {
                      setErrorMessage(null);
                      try {
                        await loginWithGoogle(user.email, user.name, user.avatarUrl, {
                          mode: 'GENERAL'
                        });
                      } catch (err: any) {
                        setErrorMessage(err?.message || t('portalAuth.authErrorFallback'));
                      }
                    }}
                    className="cursor-pointer w-full p-3 rounded-2xl border border-stone-200/80 hover:border-[#D9383A]/50 bg-stone-50/70 hover:bg-red-50/30 transition flex items-center justify-between group text-left active:scale-[0.99]"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={user.avatarUrl}
                        alt={user.name}
                        className="w-10 h-10 rounded-xl border border-white shadow-xs object-cover"
                      />
                      <div>
                        <div className="text-xs font-black text-stone-800 group-hover:text-[#D9383A] transition">
                          {user.name}
                        </div>
                        <div className="text-[11px] text-stone-400 font-mono">{user.email}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 bg-amber-50 text-[#EAA023] border border-amber-200/80 text-[11px] font-black px-2.5 py-1 rounded-xl shadow-2xs">
                      <Sparkles className="w-3 h-3 fill-current" />
                      {user.points.toLocaleString()} pts
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Security & Public ID Note */}
          <div className="bg-amber-50/70 p-3.5 rounded-2xl border border-amber-200/60 text-[11px] text-amber-950 space-y-1">
            <div className="font-bold flex items-center gap-1.5 text-stone-800">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              {t('auth.securityPublicIdTitle')}
            </div>
            <p className="text-stone-600 leading-relaxed">
              {t('auth.securityPublicIdDesc')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const AuthModal = GoogleAuthModal;
