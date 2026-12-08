import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  Phone,
  Mail,
  Lock,
  User as UserIcon,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Zap,
  ArrowRight,
  Gift,
  Coins,
  Ticket,
  Truck
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { INITIAL_USERS } from '../../mock/mockData';
import { GoogleSignInButton } from '../common/GoogleSignInButton';

interface AuthPageProps {
  initialMode?: 'login' | 'register';
}

type AuthMethod = 'phone' | 'google';
type PhoneStep = 'input_phone' | 'verify_otp';

export const AuthPage: React.FC<AuthPageProps> = ({ initialMode = 'login' }) => {
  const { t } = useTranslation();
  const {
    currentUser,
    loginWithGoogle,
    sendPhoneOtp,
    loginWithPhoneOtp,
    goToHome,
    goToProfile,
    showNotification
  } = useStore();

  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [method, setMethod] = useState<AuthMethod>('phone');

  // Phone + OTP State
  const [phoneStep, setPhoneStep] = useState<PhoneStep>('input_phone');
  const [phone, setPhone] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [otp, setOtp] = useState<string>('');
  const [debugOtp, setDebugOtp] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Anti-Spam Cooldown & Attempts
  const [cooldown, setCooldown] = useState<number>(0);
  const [attemptsLeft, setAttemptsLeft] = useState<number>(5);
  const otpInputRef = useRef<HTMLInputElement | null>(null);

  // Custom Google Email Form
  const [customEmail, setCustomEmail] = useState<string>('');
  const [googleName, setGoogleName] = useState<string>('');
  const googleEmailInputRef = useRef<HTMLInputElement | null>(null);

  // Synchronize initialMode if it changes externally
  useEffect(() => {
    setMode(initialMode);
    setPhoneStep('input_phone');
    setErrorMessage(null);
    setSuccessMessage(null);
  }, [initialMode]);

  // If user is already logged in, redirect them home
  useEffect(() => {
    if (currentUser) {
      goToHome();
    }
  }, [currentUser]);

  // Anti-spam 1s tick cooldown timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const interval = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [cooldown]);

  // Auto-focus OTP input on step change
  useEffect(() => {
    if (phoneStep === 'verify_otp' && otpInputRef.current) {
      otpInputRef.current.focus();
    }
  }, [phoneStep]);

  // Normalize and validate Vietnamese phone
  const cleanPhone = phone.replace(/[^0-9+]/g, '').replace(/^\+84/, '0').replace(/^84/, '0');
  const isPhoneValid = /^0[35789][0-9]{8}$/.test(cleanPhone);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const filtered = raw.replace(/[^0-9+\s]/g, '');
    setPhone(filtered);
    setErrorMessage(null);
  };

  // Step 1: Send OTP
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
    if (mode === 'register' && !name.trim()) {
      setErrorMessage('Vui lòng nhập Họ và tên để tạo tài khoản mới');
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
      const authType = mode === 'register' ? 'REGISTER' : 'LOGIN';
      const res = await sendPhoneOtp(cleanPhone, name.trim() || undefined, authType);
      setCooldown(res.cooldownSeconds || 60);
      setAttemptsLeft(5);
      setPhoneStep('verify_otp');
      setOtp('');
      if (res.debugOtp) {
        setDebugOtp(res.debugOtp);
      }
      setSuccessMessage(`Đã gửi mã xác thực 6 chữ số tới số điện thoại ${cleanPhone}`);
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
      const authType = mode === 'register' ? 'REGISTER' : 'LOGIN';
      const res = await loginWithPhoneOtp(cleanPhone, cleanOtp, name.trim() || undefined, authType);
      if (res.success) {
        goToProfile('orders');
      } else {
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

  // Quick fill debug OTP
  const handleQuickFillDebugOtp = () => {
    if (debugOtp) {
      setOtp(debugOtp);
      setErrorMessage(null);
    }
  };

  // Google ID Token OAuth Submit
  const handleGoogleCredential = useCallback(
    async (idToken: string) => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        await loginWithGoogle('', undefined, undefined, {
          idToken,
          mode: mode === 'register' ? 'REGISTER' : 'LOGIN'
        });
        goToProfile('orders');
      } catch (err: any) {
        setErrorMessage(err?.message || t('googleAuth.tokenError'));
      } finally {
        setIsLoading(false);
      }
    },
    [loginWithGoogle, mode, goToProfile, t]
  );

  // Google Email Submit (Register or Login)
  const handleCustomGoogleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = customEmail.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMessage(t('googleAuth.emailInvalid'));
      return;
    }
    if (mode === 'register' && !googleName.trim()) {
      setErrorMessage('Vui lòng nhập Họ và tên để tạo tài khoản mới');
      return;
    }
    setIsLoading(true);
    setErrorMessage(null);
    try {
      await loginWithGoogle(trimmedEmail, googleName.trim() || undefined, undefined, {
        mode: mode === 'register' ? 'REGISTER' : 'LOGIN'
      });
      setCustomEmail('');
      setGoogleName('');
      goToProfile('orders');
    } catch (err: any) {
      setErrorMessage(err?.message || t('portalAuth.authErrorFallback'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen min-h-[100dvh] flex flex-col justify-between bg-[#FAF7F2] py-6 sm:py-8 px-4 sm:px-6 lg:px-8 animate-in fade-in duration-300">
      {/* Top Header Row for Standalone Auth Page */}
      <div className="max-w-6xl w-full mx-auto flex items-center justify-between pb-4 sm:pb-6 border-b border-stone-200/70">
        {/* Brand Link to Home */}
        <button
          type="button"
          onClick={goToHome}
          className="cursor-pointer flex items-center gap-2.5 sm:gap-3 group select-none text-left"
          title="Về trang chủ ChickenFun"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#D9383A] text-white flex items-center justify-center font-black text-sm tracking-wider shadow-sm group-hover:bg-[#c42f31] transition">
            CF
          </div>
          <div>
            <span className="font-brand font-black text-lg sm:text-2xl tracking-tight text-stone-900 group-hover:text-[#D9383A] transition block leading-none">
              CHICKEN<span className="text-[#D9383A]">FUN</span>
            </span>
            <span className="text-[9px] font-bold text-stone-400 uppercase tracking-widest leading-none mt-1 block">
              RESTAURANT
            </span>
          </div>
        </button>

        {/* Back to Menu Pill */}
        <button
          type="button"
          onClick={goToHome}
          className="cursor-pointer inline-flex items-center gap-2 text-xs font-bold text-stone-700 hover:text-stone-900 bg-white hover:bg-stone-50 border border-stone-200 hover:border-stone-300 px-3.5 sm:px-4 py-2 rounded-xl shadow-2xs transition active:scale-95"
        >
          <ArrowLeft className="w-4 h-4 text-[#D9383A]" />
          <span>{t('productPage.backToMenu')}</span>
        </button>
      </div>

      <div className="max-w-6xl w-full mx-auto my-auto py-4 sm:py-6">
        <div className="bg-white rounded-3xl sm:rounded-[2.5rem] shadow-xl border border-stone-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[640px]">
          {/* LEFT COLUMN: BRAND PROMOTION & MEMBER PERKS (5 cols on lg) */}
          <div className="lg:col-span-5 bg-gradient-to-br from-[#FAF7F2] via-[#FFF5F5] to-amber-50/40 p-8 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-stone-200/70">
            <div className="space-y-6">
              {/* Brand Logo & Name */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#D9383A] text-white flex items-center justify-center font-black text-sm tracking-wider shadow-sm">
                  CF
                </div>
                <div>
                  <span className="font-brand font-black text-xl tracking-tight text-stone-900 block leading-tight">
                    CHICKEN<span className="text-[#D9383A]">FUN</span>
                  </span>
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">
                    Restaurant Club
                  </span>
                </div>
              </div>

              {/* Title / Slogan */}
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black bg-red-100/80 text-[#D9383A] border border-red-200">
                  <Sparkles className="w-3.5 h-3.5 fill-current" />
                  {mode === 'register' ? 'Đặc quyền thành viên mới' : 'Chào mừng bạn trở lại'}
                </span>
                <h1 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight leading-tight">
                  {mode === 'register' ? (
                    <>Gia nhập ChickenFun, nhận quà <span className="text-[#D9383A]">5,000đ</span></>
                  ) : (
                    <>Thưởng thức gà rán chuẩn vị <span className="text-[#D9383A]">giòn rụm</span></>
                  )}
                </h1>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-medium">
                  Tích điểm tự động, đổi voucher giảm sâu và theo dõi đơn giao hàng nóng hổi ngay trên mọi thiết bị.
                </p>
              </div>

              {/* 3 Loyalty Perks Card List */}
              <div className="space-y-3 pt-2">
                <div className="flex items-start gap-3 bg-white/80 p-3.5 rounded-2xl border border-stone-200/60 shadow-2xs">
                  <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-200/60">
                    <Coins className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-stone-900">Hoàn tiền tích lũy 5%</h4>
                    <p className="text-[11px] text-stone-500 leading-relaxed">
                      100 điểm = 100đ tiền mặt, trừ thẳng vào hóa đơn tiếp theo mà không giới hạn.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 bg-white/80 p-3.5 rounded-2xl border border-stone-200/60 shadow-2xs">
                  <div className="w-8 h-8 rounded-xl bg-red-50 text-[#D9383A] flex items-center justify-center shrink-0 border border-red-200/60">
                    <Ticket className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-stone-900">Voucher giảm giá tới 50K</h4>
                    <p className="text-[11px] text-stone-500 leading-relaxed">
                      Hàng loạt mã giảm giá thành viên, mã freeship và ưu đãi giờ vàng mỗi ngày.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 bg-white/80 p-3.5 rounded-2xl border border-stone-200/60 shadow-2xs">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-200/60">
                    <Truck className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-stone-900">Giao nhanh & Lưu sổ địa chỉ</h4>
                    <p className="text-[11px] text-stone-500 leading-relaxed">
                      Lưu nhiều địa chỉ nhận hàng (nhà, công ty), đặt lại đơn cũ chỉ với 1 chạm.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Security Note */}
            <div className="pt-6 border-t border-stone-200/60 flex items-center gap-2 text-[11px] text-stone-500 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Bảo mật thông tin & chống spam qua mã OTP 6 chữ số</span>
            </div>
          </div>

          {/* RIGHT COLUMN: AUTHENTICATION FORM (7 cols on lg) */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between">
            <div className="space-y-6 max-w-md mx-auto w-full">
              {/* Mode Switcher: Đăng Nhập vs Đăng Ký */}
              <div className="flex items-center justify-between border-b border-stone-200/80 pb-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setPhoneStep('input_phone');
                      setErrorMessage(null);
                    }}
                    className={`cursor-pointer px-4 py-2 rounded-xl text-sm font-black transition ${mode === 'login'
                      ? 'bg-stone-900 text-white shadow-xs'
                      : 'text-stone-500 hover:text-stone-900'
                      }`}
                  >
                    Đăng Nhập
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setPhoneStep('input_phone');
                      setErrorMessage(null);
                    }}
                    className={`cursor-pointer px-4 py-2 rounded-xl text-sm font-black transition flex items-center gap-1.5 ${mode === 'register'
                      ? 'bg-[#D9383A] text-white shadow-xs'
                      : 'text-stone-500 hover:text-stone-900'
                      }`}
                  >
                    <Gift className="w-3.5 h-3.5" />
                    <span>Đăng Ký Mới</span>
                  </button>
                </div>

                <span className="text-[11px] text-stone-400 font-medium hidden sm:block">
                  {mode === 'register' ? 'Thành viên mới' : 'Khách hàng cũ'}
                </span>
              </div>

              {/* Auth Method Tabs: Số điện thoại (OTP) vs Google */}
              <div className="grid grid-cols-2 gap-2 bg-stone-100 p-1 rounded-2xl">
                <button
                  type="button"
                  onClick={() => {
                    setMethod('phone');
                    setErrorMessage(null);
                  }}
                  className={`cursor-pointer py-2 px-3 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 ${method === 'phone'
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
                    setMethod('google');
                    setErrorMessage(null);
                  }}
                  className={`cursor-pointer py-2 px-3 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 ${method === 'google'
                    ? 'bg-white text-[#D9383A] shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                    }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Google Account</span>
                </button>
              </div>

              {/* METHOD 1: PHONE + OTP FORM */}
              {method === 'phone' && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  {/* STEP 1: ENTER PHONE NUMBER */}
                  {phoneStep === 'input_phone' && (
                    <form onSubmit={handleSendOtp} className="space-y-4">
                      {/* Error Alert */}
                      {errorMessage && (
                        <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-2xl flex flex-col gap-2.5 animate-in fade-in">
                          <div className="flex items-start gap-2.5">
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                            <span className="leading-snug font-medium">{errorMessage}</span>
                          </div>
                          {errorMessage.includes('chuyển sang tab Đăng nhập') && (
                            <button
                              type="button"
                              onClick={() => {
                                setMode('login');
                                setErrorMessage(null);
                              }}
                              className="cursor-pointer self-start text-[11px] font-bold text-[#D9383A] bg-white border border-red-200 hover:bg-red-50 px-3 py-1.5 rounded-xl transition shadow-2xs"
                            >
                              👉 Chuyển sang Đăng nhập ngay
                            </button>
                          )}
                          {errorMessage.includes('chuyển sang tab Đăng ký') && (
                            <button
                              type="button"
                              onClick={() => {
                                setMode('register');
                                setErrorMessage(null);
                              }}
                              className="cursor-pointer self-start text-[11px] font-bold text-[#D9383A] bg-white border border-red-200 hover:bg-red-50 px-3 py-1.5 rounded-xl transition shadow-2xs"
                            >
                              👉 Chuyển sang Đăng ký ngay
                            </button>
                          )}
                        </div>
                      )}

                      {/* Full Name input for registration */}
                      {mode === 'register' && (
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-stone-700 block">
                            Họ và tên <span className="text-red-500">*</span>
                          </label>
                          <div className="relative">
                            <UserIcon className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                              type="text"
                              required
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              placeholder="Nguyễn Văn An"
                              className="w-full pl-10 pr-4 py-3 rounded-xl border border-stone-300 text-xs font-semibold text-stone-900 placeholder:text-stone-400 focus:border-[#D9383A] focus:outline-none focus:ring-2 focus:ring-red-100 transition bg-white"
                            />
                          </div>
                        </div>
                      )}

                      {/* Phone Number Input */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-stone-700 block">
                          Số điện thoại nhận mã OTP <span className="text-red-500">*</span>
                        </label>
                        <div className="flex rounded-xl border border-stone-300 focus-within:border-[#D9383A] focus-within:ring-2 focus-within:ring-red-100 transition overflow-hidden bg-white shadow-2xs">
                          <div className="bg-stone-100 px-3.5 py-3 border-r border-stone-200 flex items-center gap-1.5 text-xs font-bold text-stone-700 select-none">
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
                            className="flex-1 px-4 py-3 text-sm font-bold text-stone-900 placeholder:text-stone-400 focus:outline-none"
                          />
                        </div>
                        {phone.trim() && (
                          <p className={`text-[11px] font-medium flex items-center gap-1.5 mt-1 ${isPhoneValid ? 'text-emerald-600' : 'text-stone-400'}`}>
                            {isPhoneValid ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                <span>Số điện thoại hợp lệ</span>
                              </>
                            ) : (
                              <span>Gồm 10 chữ số (VD: 0912 345 678)</span>
                            )}
                          </p>
                        )}
                      </div>

                      {/* Optional Name for login mode if user wants to update */}
                      {mode === 'login' && (
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-stone-600 flex items-center justify-between">
                            <span>Họ và tên</span>
                            <span className="text-[10px] text-stone-400 font-normal">Tùy chọn</span>
                          </label>
                          <div className="relative">
                            <UserIcon className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                              type="text"
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              placeholder="Nguyễn Văn An"
                              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 text-xs font-medium text-stone-800 placeholder:text-stone-400 focus:border-[#D9383A] focus:outline-none focus:ring-2 focus:ring-red-100 transition bg-stone-50"
                            />
                          </div>
                        </div>
                      )}

                      {/* Anti-spam & Cooldown Helper */}
                      <div className="bg-amber-50/70 p-3 rounded-2xl border border-amber-200/60 text-[11px] text-amber-950 flex items-start gap-2">
                        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <p className="leading-relaxed">
                          Mã OTP có hiệu lực trong <strong>5 phút</strong>. Hệ thống tự động giới hạn gửi lại mã sau <strong>60 giây</strong> để chống spam.
                        </p>
                      </div>

                      {/* Submit Button */}
                      <button
                        type="submit"
                        disabled={isLoading || (cleanPhone.length > 0 && !isPhoneValid) || cooldown > 0}
                        className="cursor-pointer w-full py-3.5 bg-[#D9383A] hover:bg-[#c42f31] disabled:bg-stone-300 disabled:cursor-not-allowed text-white font-black text-sm rounded-xl transition shadow-sm flex items-center justify-center gap-2 active:scale-98"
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
                            <span>{mode === 'register' ? 'Nhận mã OTP để đăng ký' : 'Nhận mã OTP để đăng nhập'}</span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </button>

                      {/* Quick Google Continue Divider inside Phone tab */}
                      <div className="pt-2 space-y-3">
                        <div className="relative flex items-center">
                          <div className="flex-grow border-t border-stone-200" />
                          <span className="shrink-0 mx-3 text-stone-400 text-[11px] uppercase font-bold tracking-wider">
                            {t('googleAuth.orDivider')}
                          </span>
                          <div className="flex-grow border-t border-stone-200" />
                        </div>
                        <GoogleSignInButton
                          mode={mode}
                          onCredential={handleGoogleCredential}
                          onError={(msg) => setErrorMessage(msg)}
                          onFallbackClick={() => {
                            setMethod('google');
                            setErrorMessage(null);
                          }}
                        />
                      </div>
                    </form>
                  )}

                  {/* STEP 2: VERIFY OTP */}
                  {phoneStep === 'verify_otp' && (
                    <form onSubmit={handleVerifyOtp} className="space-y-4 animate-in fade-in duration-200">
                      <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 text-center space-y-1">
                        <p className="text-xs text-stone-500">Mã xác thực gồm 6 chữ số đã gửi tới số</p>
                        <p className="text-sm font-black text-stone-900 font-mono tracking-wide">{cleanPhone}</p>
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
                              <p className="text-[11px] text-red-600">Bạn còn {attemptsLeft} lần thử trước khi mã bị vô hiệu hóa.</p>
                            )}
                          </div>
                        </div>
                      )}

                      {/* 6-Digit OTP Input */}
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-stone-700 block text-center">
                          Nhập 6 chữ số OTP
                        </label>
                        <div className="relative max-w-xs mx-auto">
                          <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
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
                            className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-stone-300 focus:border-[#D9383A] text-center font-mono text-xl tracking-[0.5em] font-black text-stone-900 placeholder:text-stone-300 focus:outline-none focus:ring-4 focus:ring-red-100 transition shadow-inner"
                          />
                        </div>
                      </div>

                      {/* Resend OTP Anti-Spam Timer */}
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

                      {/* Submit Button */}
                      <button
                        type="submit"
                        disabled={isLoading || otp.trim().length !== 6}
                        className="cursor-pointer w-full py-3.5 bg-[#D9383A] hover:bg-[#c42f31] disabled:bg-stone-300 disabled:cursor-not-allowed text-white font-black text-sm rounded-xl transition shadow-sm flex items-center justify-center gap-2 active:scale-98"
                      >
                        {isLoading ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            <span>Đang xác thực...</span>
                          </>
                        ) : (
                          <>
                            <span>{mode === 'register' ? 'Hoàn tất Đăng Ký' : 'Xác nhận & Đăng Nhập'}</span>
                            <CheckCircle2 className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    </form>
                  )}
                </div>
              )}

              {/* METHOD 2: GOOGLE AUTH */}
              {method === 'google' && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <p className="text-xs text-stone-500 text-center">
                    {mode === 'register'
                      ? t('googleAuth.registerWithGoogleBtn')
                      : t('googleAuth.loginWithGoogleBtn')}
                  </p>

                  {/* Error Alert for Google tab */}
                  {errorMessage && (
                    <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-2xl flex flex-col gap-2.5 animate-in fade-in">
                      <div className="flex items-start gap-2.5">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                        <span className="leading-snug font-medium">{errorMessage}</span>
                      </div>
                      {errorMessage.includes('Đăng nhập') && mode === 'register' && (
                        <button
                          type="button"
                          onClick={() => {
                            setMode('login');
                            setErrorMessage(null);
                          }}
                          className="cursor-pointer self-start text-[11px] font-bold text-[#D9383A] bg-white border border-red-200 hover:bg-red-50 px-3 py-1.5 rounded-xl transition shadow-2xs"
                        >
                          👉 {t('googleAuth.switchToLogin')}
                        </button>
                      )}
                      {errorMessage.includes('Đăng ký') && mode === 'login' && (
                        <button
                          type="button"
                          onClick={() => {
                            setMode('register');
                            setErrorMessage(null);
                          }}
                          className="cursor-pointer self-start text-[11px] font-bold text-[#D9383A] bg-white border border-red-200 hover:bg-red-50 px-3 py-1.5 rounded-xl transition shadow-2xs"
                        >
                          👉 {t('googleAuth.switchToRegister')}
                        </button>
                      )}
                    </div>
                  )}

                  {/* Official Google OAuth Button / Fallback */}
                  <GoogleSignInButton
                    mode={mode}
                    onCredential={handleGoogleCredential}
                    onError={(msg) => setErrorMessage(msg)}
                    onFallbackClick={() => googleEmailInputRef.current?.focus()}
                  />

                  {/* Custom Google Email Form */}
                  <form onSubmit={handleCustomGoogleSubmit} className="space-y-3 pt-1">
                    {mode === 'register' && (
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-stone-700 block">
                          {t('googleAuth.nameLabel')} <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <UserIcon className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            required
                            value={googleName}
                            onChange={(e) => {
                              setGoogleName(e.target.value);
                              setErrorMessage(null);
                            }}
                            placeholder={t('googleAuth.namePlaceholder')}
                            className="w-full pl-10 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-semibold focus:border-[#D9383A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D9383A]/10 transition"
                          />
                        </div>
                      </div>
                    )}

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-stone-700 block">
                        {t('googleAuth.emailLabel')} <span className="text-red-500">*</span>
                      </label>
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
                          placeholder="ten.ban@gmail.com"
                          className="flex-1 px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-semibold focus:border-[#D9383A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D9383A]/10 transition"
                        />
                        <button
                          type="submit"
                          disabled={isLoading}
                          className="cursor-pointer bg-[#D9383A] hover:bg-[#c42f31] disabled:bg-stone-300 text-white px-5 py-2.5 rounded-xl font-extrabold text-xs transition shadow-sm active:scale-95 shrink-0"
                        >
                          {mode === 'register' ? 'Đăng Ký' : 'Đăng Nhập'}
                        </button>
                      </div>
                    </div>
                  </form>

                  <div className="relative flex py-1 items-center">
                    <div className="flex-grow border-t border-stone-200" />
                    <span className="shrink-0 mx-3 text-stone-400 text-[11px] uppercase font-bold tracking-wider">
                      Chọn tài khoản mẫu (1 chạm)
                    </span>
                    <div className="flex-grow border-t border-stone-200" />
                  </div>

                  {/* Quick Demo Google Accounts */}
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
                            goToHome();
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
            </div>

            {/* Bottom Switcher: Chưa có tài khoản / Đã có tài khoản */}
            <div className="pt-6 border-t border-stone-100 text-center text-xs text-stone-500 font-medium">
              {mode === 'login' ? (
                <p>
                  Chưa có tài khoản thành viên?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setPhoneStep('input_phone');
                      setErrorMessage(null);
                    }}
                    className="cursor-pointer font-bold text-[#D9383A] hover:underline"
                  >
                    Đăng ký ngay (Nhận 5,000đ)
                  </button>
                </p>
              ) : (
                <p>
                  Đã có tài khoản ChickenFun?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setPhoneStep('input_phone');
                      setErrorMessage(null);
                    }}
                    className="cursor-pointer font-bold text-[#D9383A] hover:underline"
                  >
                    Đăng nhập tại đây
                  </button>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Standalone Minimalist Footer */}
      <div className="max-w-6xl w-full mx-auto pt-6 text-center text-xs text-stone-600 space-y-1">
        <p className="font-medium text-stone-600">
          © 2026 ChickenFun Restaurant. Hệ thống nhà hàng ẩm thực gà rán giòn rụm & thức ăn nhanh.
        </p>
        <div className="flex items-center justify-center gap-4 text-[11px] text-stone-600">
          <span>Bảo mật chuẩn OTP</span>
          <span>•</span>
          <span>Quyền riêng tư thành viên</span>
          <span>•</span>
          <span>Hotline hỗ trợ: 1900 1234</span>
        </div>
      </div>
    </div>
  );
};

export const LoginPage: React.FC = () => <AuthPage initialMode="login" />;
export const RegisterPage: React.FC = () => <AuthPage initialMode="register" />;
