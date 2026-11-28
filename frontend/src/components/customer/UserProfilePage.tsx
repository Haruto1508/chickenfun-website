import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  User as UserIcon,
  ShieldCheck,
  Ticket,
  LogOut,
  Copy,
  Check,
  Coins,
  MapPin,
  Home,
  Building,
  Plus,
  Trash2,
  Clock,
  ShoppingBag,
  ExternalLink,
  Search,
  RefreshCw,
  Package,
  X
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { AddressLabel, DeliveryAddress } from '../../types';
import { ConfirmModal } from '../common/ConfirmModal';
import { Pagination } from '../common/Pagination';

export const UserProfilePage: React.FC = () => {
  const { t } = useTranslation();
  const {
    currentUser,
    loginWithGoogle,
    orders,
    savedAddresses,
    addSavedAddress,
    deleteSavedAddress,
    setDefaultSavedAddress,
    vouchers,
    applyVoucher,
    goToCheckout,
    goToVouchers,
    goToOrderHistory,
    profileInitialTab,
    reorder,
    setCustomerView,
    setActiveOrder,
    logout,
    formatCurrency,
    showNotification,
    goToLogin,
    getLocalizedText
  } = useStore();

  const [activeTab, setActiveTab] = useState<'orders' | 'addresses' | 'vouchers'>(
    profileInitialTab || 'orders'
  );
  const [copied, setCopied] = useState<boolean>(false);
  const [orderSearch, setOrderSearch] = useState<string>('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [userOrderPage, setUserOrderPage] = useState<number>(1);
  const [userOrderPageSize, setUserOrderPageSize] = useState<number>(5);
  const [userVoucherPage, setUserVoucherPage] = useState<number>(1);
  const [userVoucherPageSize, setUserVoucherPageSize] = useState<number>(6);

  React.useEffect(() => {
    if (profileInitialTab) {
      setActiveTab(profileInitialTab);
    }
  }, [profileInitialTab]);

  // New address form state
  const [isAddingAddress, setIsAddingAddress] = useState<boolean>(false);
  const [newRecipientName, setNewRecipientName] = useState<string>(currentUser?.name || '');
  const [newPhone, setNewPhone] = useState<string>(currentUser?.phone || '');
  const [newAddressLine, setNewAddressLine] = useState<string>('');
  const [newWard, setNewWard] = useState<string>('');
  const [newDistrict, setNewDistrict] = useState<string>('');
  const [newCity, setNewCity] = useState<string>('TP. Hồ Chí Minh');
  const [newLabel, setNewLabel] = useState<AddressLabel>('HOME');
  const [isDefaultNew, setIsDefaultNew] = useState<boolean>(false);
  const [addressToDelete, setAddressToDelete] = useState<DeliveryAddress | null>(null);

  const handleDemoLogin = () => {
    loginWithGoogle(
      'an.nguyen@example.com',
      'Nguyễn Văn An',
      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'
    );
    showNotification('Đăng nhập tài khoản mẫu thành công!', 'success', 'Chào mừng Nguyễn Văn An');
  };

  const handleCopyPublicId = () => {
    if (!currentUser) return;
    navigator.clipboard.writeText(currentUser.publicId);
    setCopied(true);
    showNotification(t('auth.copiedToast', { id: currentUser.publicId }), 'info');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCreateAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRecipientName.trim() || !newPhone.trim() || !newAddressLine.trim()) {
      showNotification(t('messages.validationRequired'), 'error');
      return;
    }

    addSavedAddress({
      userId: currentUser?.id || 0,
      userPublicId: currentUser?.publicId || 'guest_user',
      recipientName: newRecipientName.trim(),
      phoneNumber: newPhone.trim(),
      addressLine: newAddressLine.trim(),
      ward: newWard.trim() || undefined,
      district: newDistrict.trim() || undefined,
      city: newCity.trim(),
      label: newLabel,
      isDefault: isDefaultNew
    });

    setIsAddingAddress(false);
    setNewAddressLine('');
    setNewWard('');
    setNewDistrict('');
  };

  const userOrders = (orders || []).filter((o) => {
    if (!o) return false;
    if (currentUser) {
      return o.userPublicId === currentUser.publicId || o.userId === currentUser.id;
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
      {/* Top Breadcrumb & Header */}
      <div className="flex items-center justify-between border-b border-stone-200/80 pb-4">
        <div>
          <button
            type="button"
            onClick={() => setCustomerView('menu')}
            className="cursor-pointer inline-flex items-center gap-2 text-xs font-bold text-stone-500 hover:text-[#D9383A] mb-1.5 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t('productPage.backToMenu')}</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
            {t('auth.profileTitle')}
          </h1>
        </div>

        {currentUser ? (
          <button
            type="button"
            onClick={logout}
            className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-bold text-stone-600 hover:text-[#D9383A] bg-stone-100 hover:bg-red-50 hover:border-red-200 px-3.5 py-2 rounded-xl border border-stone-200 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{t('auth.logout')}</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDemoLogin}
              className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-bold text-amber-900 bg-amber-50 hover:bg-amber-100 px-3.5 py-2 rounded-xl border border-amber-300 transition"
            >
              <span>Dùng tài khoản mẫu</span>
            </button>
            <button
              type="button"
              onClick={goToLogin}
              className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-bold text-white bg-[#D9383A] hover:bg-[#c42f31] px-4 py-2 rounded-xl transition shadow-xs"
            >
              <span>{t('nav.login')}</span>
            </button>
          </div>
        )}
      </div>

      {/* Guest Notice Alert */}
      {!currentUser && (
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 shrink-0">
              <UserIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-black text-stone-900">
                Bạn đang xem ở chế độ Khách
              </h3>
              <p className="text-[11px] text-stone-600 mt-0.5">
                Đăng nhập để tích điểm thưởng, đồng bộ sổ địa chỉ và nhận trọn bộ đặc quyền thành viên.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDemoLogin}
              className="cursor-pointer px-3.5 py-1.5 bg-white hover:bg-stone-50 border border-amber-300 text-amber-900 rounded-xl text-xs font-bold transition shadow-2xs"
            >
              Dùng tài khoản mẫu
            </button>
            <button
              type="button"
              onClick={goToLogin}
              className="cursor-pointer px-4 py-1.5 bg-[#D9383A] hover:bg-[#c42f31] text-white rounded-xl text-xs font-black shadow-xs transition"
            >
              Đăng nhập ngay
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Col (4 cols): User Card, Public ID Demo & Loyalty Wallet */}
        <div className="lg:col-span-4 space-y-6">
          {currentUser ? (
            <>
              {/* User Profile Info Card */}
              <div className="bg-white p-6 rounded-[2rem] border border-stone-200/80 shadow-xs space-y-4 text-center sm:text-left">
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <img
                    src={currentUser.avatarUrl}
                    alt={currentUser.name}
                    className="w-20 h-20 rounded-3xl border-2 border-white object-cover shadow-sm ring-2 ring-amber-200"
                  />
                  <div className="space-y-1">
                    <h2 className="font-black text-lg text-stone-900 leading-snug">
                      {currentUser.name}
                    </h2>
                    <p className="text-xs text-stone-500 font-mono">{currentUser.email}</p>
                    <div className="pt-1 flex flex-wrap gap-1.5 justify-center sm:justify-start">
                      <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-emerald-200">
                        {t('auth.googleMember')}
                      </span>
                      <span className="text-[10px] text-stone-400">
                        {t('auth.joinedAt')} {new Date(currentUser.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Member Public Code Box */}
              <div className="bg-amber-50/70 p-5 rounded-[2rem] border border-amber-200/70 text-xs">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-black text-stone-800 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-[#D9383A]" />
                      {t('auth.publicIdLabel')}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyPublicId}
                      className="cursor-pointer text-[10px] font-bold text-[#D9383A] hover:bg-amber-100 flex items-center gap-1 bg-white px-2.5 py-1 rounded-xl border border-amber-200 transition shadow-2xs"
                    >
                      {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      {copied ? t('auth.copied') : t('auth.copy')}
                    </button>
                  </div>
                  <div className="font-mono bg-white p-2.5 rounded-xl border border-amber-200 text-stone-800 text-xs select-all shadow-inner font-semibold">
                    {currentUser.publicId}
                  </div>
                  <p className="text-[10px] text-stone-500 mt-1.5 leading-relaxed">
                    {t('auth.publicIdHint')}
                  </p>
                </div>
              </div>

              {/* Points Wallet Card */}
              <div className="bg-stone-900 text-white p-6 rounded-2xl shadow-sm border border-stone-800 space-y-3">
                <div className="flex items-center justify-between border-b border-stone-800 pb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-400">
                    {t('auth.pointsWallet')}
                  </span>
                  <span className="text-[10px] text-amber-400 font-mono">100 pt = 100 đ</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl sm:text-4xl font-black text-white">
                    {currentUser.points.toLocaleString()}
                  </span>
                  <span className="text-xs font-bold text-stone-400">
                    pts ({formatCurrency(currentUser.points)})
                  </span>
                </div>
                <p className="text-[11px] text-stone-400 font-normal leading-relaxed">
                  {t('auth.pointsExplanation')}
                </p>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={goToVouchers}
                    className="cursor-pointer w-full py-3 bg-[#D9383A] hover:bg-[#c42f31] text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-sm transition active:scale-98"
                  >
                    <span>{t('auth.rewardsShop')}</span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Guest Profile Info Card */}
              <div className="bg-white p-6 rounded-[2rem] border border-stone-200/80 shadow-xs space-y-4 text-center sm:text-left">
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="w-20 h-20 rounded-3xl bg-amber-50 flex items-center justify-center text-amber-600 border border-amber-200 shadow-inner">
                    <UserIcon className="w-10 h-10" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="font-black text-lg text-stone-900 leading-snug">
                      Khách Vãng Lai
                    </h2>
                    <p className="text-xs text-stone-400 font-mono">Chưa đăng nhập</p>
                    <div className="pt-1 flex flex-wrap gap-1.5 justify-center sm:justify-start">
                      <span className="bg-amber-50 text-amber-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-amber-200">
                        Chế độ Khách
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={handleDemoLogin}
                    className="cursor-pointer w-full py-2.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold rounded-xl text-xs transition flex items-center justify-center gap-1.5"
                  >
                    <span>Đăng nhập tài khoản mẫu (Nguyễn Văn An)</span>
                  </button>
                  <button
                    type="button"
                    onClick={goToLogin}
                    className="cursor-pointer w-full py-2.5 bg-[#D9383A] hover:bg-[#c42f31] text-white font-black rounded-xl text-xs shadow-xs transition"
                  >
                    Đăng nhập tài khoản
                  </button>
                </div>
              </div>

              {/* Member Benefits Prompt Box */}
              <div className="bg-amber-50/70 p-5 rounded-[2rem] border border-amber-200/70 text-xs space-y-2">
                <div className="font-black text-stone-800 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#D9383A]" />
                  <span>Đặc Quyền Thành Viên</span>
                </div>
                <p className="text-[11px] text-stone-600 leading-relaxed">
                  Thành viên được hoàn 5% điểm thưởng mỗi hóa đơn, đổi voucher ăn thả ga và đồng bộ sổ địa chỉ nhận hàng lên máy chủ.
                </p>
              </div>

              {/* Points Wallet Preview Card */}
              <div className="bg-stone-900 text-white p-6 rounded-2xl shadow-sm border border-stone-800 space-y-3">
                <div className="flex items-center justify-between border-b border-stone-800 pb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-400">
                    Ví điểm thưởng
                  </span>
                  <span className="text-[10px] text-amber-400 font-mono">100 pt = 100 đ</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl sm:text-4xl font-black text-white">0</span>
                  <span className="text-xs font-bold text-stone-400">pts (0 VNĐ)</span>
                </div>
                <p className="text-[11px] text-stone-400 font-normal leading-relaxed">
                  Đăng nhập tài khoản để nhận điểm thưởng và đổi mã giảm giá ăn gà rán miễn phí.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={goToVouchers}
                    className="cursor-pointer w-full py-2.5 bg-[#D9383A] hover:bg-[#c42f31] text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-sm transition"
                  >
                    <span>Khám phá kho voucher</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Right Col (8 cols): Tabs (Addresses, Orders, Vouchers) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Navigation Tabs */}
          <div className="bg-stone-100 p-1.5 rounded-2xl flex items-center gap-2 border border-stone-200 overflow-x-auto scrollbar-none">
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`cursor-pointer flex-1 py-2.5 px-3 sm:px-4 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 whitespace-nowrap ${
                activeTab === 'orders'
                  ? 'bg-white text-[#D9383A] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Lịch Sử Mua Hàng ({userOrders.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('addresses')}
              className={`cursor-pointer flex-1 py-2.5 px-3 sm:px-4 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 whitespace-nowrap ${
                activeTab === 'addresses'
                  ? 'bg-white text-[#D9383A] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Sổ Địa Chỉ ({(savedAddresses || []).length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('vouchers')}
              className={`cursor-pointer flex-1 py-2.5 px-3 sm:px-4 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 whitespace-nowrap ${
                activeTab === 'vouchers'
                  ? 'bg-white text-[#D9383A] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Ticket className="w-3.5 h-3.5" />
              <span>Voucher Ưu Đãi ({(vouchers || []).length})</span>
            </button>
          </div>

          {/* TAB 1: SAVED ADDRESSES */}
          {activeTab === 'addresses' && (
            <div className="bg-white p-6 rounded-[2rem] border border-stone-200/80 shadow-xs space-y-5 animate-in fade-in">
              <div className="flex items-center justify-between border-b border-stone-100 pb-4">
                <div>
                  <h3 className="font-black text-sm text-stone-900">
                    {t('address.savedAddressesTitle')}
                  </h3>
                  <p className="text-xs text-stone-500">
                    {t('address.savedAddressesSubtitle')}
                  </p>
                </div>

                {!isAddingAddress && (
                  <button
                    type="button"
                    onClick={() => setIsAddingAddress(true)}
                    className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-bold text-white bg-[#D9383A] hover:bg-[#c42f31] px-4 py-2 rounded-xl shadow-xs transition"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{t('address.addNewAddress')}</span>
                  </button>
                )}
              </div>

              {/* Form Add New Address */}
              {isAddingAddress && (
                <form
                  onSubmit={handleCreateAddress}
                  className="bg-stone-50 p-5 rounded-2xl border border-stone-200/80 space-y-3.5 animate-in fade-in"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-stone-200">
                    <span className="font-black text-xs text-stone-800">
                      {t('address.addNewAddress')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsAddingAddress(false)}
                      className="cursor-pointer p-1 text-stone-400 hover:text-stone-600 rounded-lg"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-stone-600 mb-1 block">
                        {t('address.recipientName')} *
                      </label>
                      <input
                        type="text"
                        required
                        value={newRecipientName}
                        onChange={(e) => setNewRecipientName(e.target.value)}
                        placeholder="VD: Nguyễn Văn An"
                        className="w-full px-3.5 py-2 bg-white border border-stone-200 rounded-xl text-xs focus:border-[#D9383A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-stone-600 mb-1 block">
                        {t('address.phoneNumber')} *
                      </label>
                      <input
                        type="tel"
                        required
                        value={newPhone}
                        onChange={(e) => setNewPhone(e.target.value)}
                        placeholder="VD: 0912 345 678"
                        className="w-full px-3.5 py-2 bg-white border border-stone-200 rounded-xl text-xs focus:border-[#D9383A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-stone-600 mb-1 block">
                      {t('address.addressLine')} *
                    </label>
                    <input
                      type="text"
                      required
                      value={newAddressLine}
                      onChange={(e) => setNewAddressLine(e.target.value)}
                      placeholder="VD: Số 720A Điện Biên Phủ, Tòa Landmark 81"
                      className="w-full px-3.5 py-2 bg-white border border-stone-200 rounded-xl text-xs focus:border-[#D9383A] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="text-[11px] font-bold text-stone-600 mb-1 block">
                        {t('address.ward')}
                      </label>
                      <input
                        type="text"
                        value={newWard}
                        onChange={(e) => setNewWard(e.target.value)}
                        placeholder="Phường 22"
                        className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs focus:border-[#D9383A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-stone-600 mb-1 block">
                        {t('address.district')}
                      </label>
                      <input
                        type="text"
                        value={newDistrict}
                        onChange={(e) => setNewDistrict(e.target.value)}
                        placeholder="Quận Bình Thạnh"
                        className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs focus:border-[#D9383A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-stone-600 mb-1 block">
                        {t('address.city')}
                      </label>
                      <input
                        type="text"
                        value={newCity}
                        onChange={(e) => setNewCity(e.target.value)}
                        placeholder="TP. Hồ Chí Minh"
                        className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs focus:border-[#D9383A] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Label Choice */}
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] font-bold text-stone-600">
                      {t('address.label')}:
                    </span>
                    <button
                      type="button"
                      onClick={() => setNewLabel('HOME')}
                      className={`cursor-pointer px-3 py-1 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
                        newLabel === 'HOME'
                          ? 'bg-[#D9383A] text-white'
                          : 'bg-white border border-stone-200 text-stone-600'
                      }`}
                    >
                      <Home className="w-3 h-3" />
                      {t('address.labelHome')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewLabel('OFFICE')}
                      className={`cursor-pointer px-3 py-1 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
                        newLabel === 'OFFICE'
                          ? 'bg-[#EAA023] text-white'
                          : 'bg-white border border-stone-200 text-stone-600'
                      }`}
                    >
                      <Building className="w-3 h-3" />
                      {t('address.labelOffice')}
                    </button>
                  </div>

                  <div className="pt-1">
                    <label className="flex items-center gap-2 cursor-pointer text-xs text-stone-700">
                      <input
                        type="checkbox"
                        checked={isDefaultNew}
                        onChange={(e) => setIsDefaultNew(e.target.checked)}
                        className="w-4 h-4 text-[#D9383A] rounded border-stone-300 focus:ring-red-400"
                      />
                      <span>{t('address.setDefault')}</span>
                    </label>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingAddress(false)}
                      className="cursor-pointer px-4 py-2 bg-stone-200 hover:bg-stone-300 text-stone-700 rounded-xl text-xs font-bold transition"
                    >
                      Hủy bỏ
                    </button>
                    <button
                      type="submit"
                      className="cursor-pointer px-5 py-2 bg-[#D9383A] hover:bg-[#c42f31] text-white rounded-xl text-xs font-black shadow-xs transition"
                    >
                      Lưu Địa Chỉ
                    </button>
                  </div>
                </form>
              )}

              {/* Saved Addresses Cards */}
              <div className="space-y-3">
                {(savedAddresses || []).length === 0 ? (
                  <div className="p-8 text-center bg-stone-50 rounded-2xl border border-dashed border-stone-200 space-y-3">
                    <MapPin className="w-8 h-8 text-stone-300 mx-auto" />
                    <div>
                      <p className="text-xs font-bold text-stone-700">Chưa có địa chỉ nào trong sổ tay</p>
                      <p className="text-[11px] text-stone-400 mt-0.5">
                        Thêm địa chỉ giao hàng để đặt gà rán nhanh chóng trong 1 bước
                      </p>
                    </div>
                    {!isAddingAddress && (
                      <button
                        type="button"
                        onClick={() => setIsAddingAddress(true)}
                        className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-bold text-[#D9383A] bg-red-50 hover:bg-red-100 border border-red-200 px-3.5 py-1.5 rounded-xl transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Thêm địa chỉ đầu tiên</span>
                      </button>
                    )}
                  </div>
                ) : (
                  (savedAddresses || []).map((addr) => (
                    <div
                      key={addr.id}
                      className="p-4 rounded-2xl border border-stone-200 bg-stone-50/60 hover:bg-white transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-stone-200 text-stone-700">
                            {addr.label === 'HOME' && <Home className="w-3 h-3 text-[#D9383A]" />}
                            {addr.label === 'OFFICE' && <Building className="w-3 h-3 text-[#EAA023]" />}
                            {addr.label === 'HOME' ? t('address.labelHome') : addr.label === 'OFFICE' ? t('address.labelOffice') : t('address.labelOther')}
                          </span>

                          {addr.isDefault && (
                            <span className="text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-300 px-2 py-0.5 rounded">
                              {t('address.defaultBadge')}
                            </span>
                          )}
                        </div>

                        <div className="text-xs font-black text-stone-900 pt-0.5">
                          {addr.recipientName} • <span className="text-stone-600 font-mono font-medium">{addr.phoneNumber}</span>
                        </div>

                        <div className="text-xs text-stone-600 leading-relaxed">
                          {addr.addressLine}
                          {addr.ward ? `, ${addr.ward}` : ''}
                          {addr.district ? `, ${addr.district}` : ''}
                          {addr.city ? `, ${addr.city}` : ''}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        {!addr.isDefault && (
                          <button
                            type="button"
                            onClick={() => setDefaultSavedAddress(addr.id)}
                            className="cursor-pointer text-[11px] font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2.5 py-1 rounded-xl transition"
                          >
                            {t('address.setDefault')}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setAddressToDelete(addr)}
                          className="cursor-pointer p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition"
                          title={t('address.deleteAddress')}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 2: ORDER HISTORY */}
          {activeTab === 'orders' && (
            <div className="bg-white p-6 rounded-[2rem] border border-stone-200/80 shadow-xs space-y-5 animate-in fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
                <div>
                  <h3 className="font-black text-sm text-stone-900">
                    Lịch Sử Mua Hàng ({userOrders.length} đơn)
                  </h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Theo dõi trạng thái đơn hàng và đặt lại các món yêu thích trong 1 chạm
                  </p>
                </div>
              </div>

              {/* Search & Filter Bar */}
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={(e) => {
                      setOrderSearch(e.target.value);
                      setUserOrderPage(1);
                    }}
                    placeholder="Tìm theo mã đơn (JB-...) hoặc tên món..."
                    className="w-full pl-8 pr-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-[#D9383A]"
                  />
                </div>

                <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
                  {[
                    { id: 'all', label: 'Tất cả' },
                    { id: 'PENDING', label: 'Chờ xử lý' },
                    { id: 'PREPARING', label: 'Đang nấu' },
                    { id: 'READY', label: 'Sẵn sàng' },
                    { id: 'DELIVERING', label: 'Đang giao' },
                    { id: 'COMPLETED', label: 'Hoàn thành' }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setOrderStatusFilter(tab.id);
                        setUserOrderPage(1);
                      }}
                      className={`cursor-pointer px-2.5 py-1 rounded-lg text-[11px] font-bold transition whitespace-nowrap ${
                        orderStatusFilter === tab.id
                          ? 'bg-[#D9383A] text-white shadow-2xs'
                          : 'bg-stone-100 hover:bg-stone-200 text-stone-600'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {userOrders.length === 0 ? (
                <div className="text-center py-12 text-stone-400 text-xs space-y-3">
                  <ShoppingBag className="w-10 h-10 mx-auto text-stone-300" />
                  <p>Bạn chưa có đơn hàng nào tại ChickenFun.</p>
                  <button
                    type="button"
                    onClick={() => setCustomerView('menu')}
                    className="cursor-pointer bg-[#D9383A] text-white px-4 py-2 rounded-xl text-xs font-bold"
                  >
                    Xem thực đơn & Đặt gà ngay
                  </button>
                </div>
              ) : (
                (() => {
                  const filtered = userOrders.filter((order) => {
                    if (!order) return false;
                    const matchStatus = orderStatusFilter === 'all' || order.status === orderStatusFilter;
                    const q = orderSearch.trim().toLowerCase();
                    const matchSearch =
                      !q ||
                      (order.orderNumber && order.orderNumber.toLowerCase().includes(q)) ||
                      (order.publicId && order.publicId.toLowerCase().includes(q)) ||
                      (order.items &&
                        order.items.some(
                          (i) =>
                            i &&
                            i.productName &&
                            getLocalizedText(i.productName).toLowerCase().includes(q)
                        ));
                    return matchStatus && matchSearch;
                  });

                  const totalCount = filtered.length;
                  const totalPages = Math.ceil(totalCount / userOrderPageSize) || 1;
                  const safePage = Math.min(Math.max(1, userOrderPage), totalPages);
                  const paginated = filtered.slice((safePage - 1) * userOrderPageSize, safePage * userOrderPageSize);

                  return (
                    <div className="space-y-4">
                      {paginated.map((order) => {
                      const getBadge = (s?: string) => {
                        switch (s) {
                          case 'PENDING':
                            return { label: 'Chờ tiếp nhận', classes: 'bg-amber-50 text-amber-700 border-amber-200' };
                          case 'PREPARING':
                            return { label: 'Bếp đang làm món', classes: 'bg-orange-50 text-orange-700 border-orange-200' };
                          case 'READY':
                            return { label: 'Sẵn sàng giao / lấy', classes: 'bg-blue-50 text-blue-700 border-blue-200' };
                          case 'DELIVERING':
                            return { label: 'Đang giao hàng', classes: 'bg-purple-50 text-purple-700 border-purple-200' };
                          case 'COMPLETED':
                            return { label: 'Đã hoàn thành', classes: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
                          default:
                            return { label: s || 'Chờ xử lý', classes: 'bg-stone-100 text-stone-700 border-stone-200' };
                        }
                      };
                      const badge = getBadge(order.status);

                      return (
                        <div
                          key={order.id}
                          className="rounded-2xl border border-stone-200 bg-stone-50/50 hover:bg-white transition shadow-2xs overflow-hidden"
                        >
                          <div className="p-4 border-b border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono font-black text-xs text-stone-900">
                                {order.orderNumber || 'JB-ORDER'}
                              </span>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-stone-200 text-stone-700">
                                {order.orderType === 'DELIVERY' ? 'Giao tận nơi' : 'Mang về'}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${badge.classes}`}>
                                {badge.label}
                              </span>
                              <span className="text-[10px] text-stone-400">
                                {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'Mới tạo'}
                              </span>
                            </div>
                          </div>

                          <div className="p-4 space-y-3">
                            <div className="divide-y divide-stone-100 text-xs">
                              {(order.items || []).map((i, itemIdx) => (
                                <div key={i.id || itemIdx} className="py-1.5 first:pt-0 last:pb-0 flex justify-between gap-2">
                                  <div>
                                    <span className="font-mono font-black text-[#D9383A] mr-2">{i.quantity || 1}x</span>
                                    <span className="font-semibold text-stone-800">{getLocalizedText(i.productName)}</span>
                                    {i.customizationNote && (
                                      <span className="text-[10px] text-stone-500 block italic">{i.customizationNote}</span>
                                    )}
                                  </div>
                                  <span className="font-mono font-bold text-stone-900">{formatCurrency(i.totalPrice || 0)}</span>
                                </div>
                              ))}
                            </div>

                            {order.deliveryAddress && (
                              <div className="text-[11px] text-stone-500 flex items-start gap-1.5 pt-1">
                                <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0 mt-0.5" />
                                <span className="truncate">{order.deliveryAddress}</span>
                              </div>
                            )}

                            <div className="pt-2 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="flex items-center gap-2 text-xs">
                                <span className="font-black text-[#D9383A] font-mono text-sm">
                                  {formatCurrency(order.totalAmount || 0)}
                                </span>
                                <span className="text-[10px] text-stone-400">
                                  ({t(`paymentMethod.${order.paymentMethod || 'CASH'}`)})
                                </span>
                                {order.pointsEarned ? (
                                  <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                                    +{order.pointsEarned} pts
                                  </span>
                                ) : null}
                              </div>

                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveOrder(order);
                                    setCustomerView('order_success');
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                  }}
                                  className="cursor-pointer inline-flex items-center gap-1 text-xs font-bold text-stone-700 hover:text-stone-900 bg-stone-200 hover:bg-stone-300 px-3 py-1.5 rounded-xl transition"
                                >
                                  <ExternalLink className="w-3 h-3" />
                                  <span>Theo dõi</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => reorder(order)}
                                  className="cursor-pointer inline-flex items-center gap-1 text-xs font-black text-white bg-[#D9383A] hover:bg-[#c42f31] px-3.5 py-1.5 rounded-xl transition shadow-2xs active:scale-95"
                                >
                                  <RefreshCw className="w-3 h-3" />
                                  <span>Đặt lại đơn</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                      {totalCount > 0 && (
                        <Pagination
                          currentPage={safePage}
                          totalPages={totalPages}
                          totalItems={totalCount}
                          pageSize={userOrderPageSize}
                          onPageChange={setUserOrderPage}
                          onPageSizeChange={(newSize) => {
                            setUserOrderPageSize(newSize);
                            setUserOrderPage(1);
                          }}
                          pageSizeOptions={[5, 10, 15]}
                          itemLabel={t('pagination.orders')}
                        />
                      )}
                    </div>
                  );
                })()
              )}
            </div>
          )}

          {/* TAB 3: VOUCHERS */}
          {activeTab === 'vouchers' && (
            <div className="bg-white p-6 rounded-[2rem] border border-stone-200/80 shadow-xs space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <h3 className="font-black text-sm text-stone-900">
                  Mã Giảm Giá Khả Dụng
                </h3>
                <button
                  type="button"
                  onClick={goToVouchers}
                  className="cursor-pointer text-xs font-bold text-[#D9383A] hover:underline"
                >
                  Xem toàn bộ kho voucher →
                </button>
              </div>

              {(() => {
                const safeVouchersList = vouchers || [];
                const totalCount = safeVouchersList.length;
                const totalPages = Math.ceil(totalCount / userVoucherPageSize) || 1;
                const safePage = Math.min(Math.max(1, userVoucherPage), totalPages);
                const paginated = safeVouchersList.slice((safePage - 1) * userVoucherPageSize, safePage * userVoucherPageSize);

                return (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {totalCount === 0 ? (
                        <div className="col-span-full p-8 text-center bg-stone-50 rounded-2xl border border-dashed border-stone-200 space-y-3">
                          <Ticket className="w-8 h-8 text-stone-300 mx-auto" />
                          <p className="text-xs font-bold text-stone-700">Hiện tại chưa có mã giảm giá nào</p>
                          <button
                            type="button"
                            onClick={goToVouchers}
                            className="cursor-pointer text-xs font-bold text-[#D9383A] hover:underline"
                          >
                            Đến Kho Voucher đổi điểm →
                          </button>
                        </div>
                      ) : (
                        paginated.map((v) => (
                          <div
                            key={v.id}
                            className="p-3.5 rounded-2xl border border-stone-200 bg-stone-50/60 space-y-2 relative"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono font-black text-xs text-[#D9383A] bg-red-50 border border-red-200 px-2 py-0.5 rounded-lg">
                                {v.code}
                              </span>
                              <span className="text-[10px] text-stone-400 font-mono">
                                {v.publicId}
                              </span>
                            </div>

                            <div className="text-xs font-bold text-stone-800">
                              {getLocalizedText(v.title)}
                            </div>

                            <p className="text-[11px] text-stone-500 line-clamp-2">
                              {getLocalizedText(v.description)}
                            </p>

                            <div className="pt-1 flex items-center justify-between">
                              <span className="text-[11px] text-amber-700 font-bold">
                                {v.pointsCost === 0 ? 'Miễn phí' : `${v.pointsCost.toLocaleString()} điểm`}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  applyVoucher(v.code);
                                  goToCheckout();
                                }}
                                className="cursor-pointer text-xs font-black bg-[#D9383A] text-white px-3 py-1 rounded-xl shadow-2xs hover:bg-[#c42f31] transition"
                              >
                                Áp dụng
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {totalCount > 0 && (
                      <Pagination
                        currentPage={safePage}
                        totalPages={totalPages}
                        totalItems={totalCount}
                        pageSize={userVoucherPageSize}
                        onPageChange={setUserVoucherPage}
                        onPageSizeChange={(newSize) => {
                          setUserVoucherPageSize(newSize);
                          setUserVoucherPage(1);
                        }}
                        pageSizeOptions={[6, 12, 18]}
                        itemLabel={t('pagination.vouchers')}
                      />
                    )}
                  </>
                );
              })()}
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Modal for Address Deletion */}
      <ConfirmModal
        isOpen={!!addressToDelete}
        title="Xác nhận xóa địa chỉ"
        variant="danger"
        confirmText="Xóa địa chỉ"
        cancelText="Giữ lại"
        message={
          addressToDelete ? (
            <div className="space-y-2">
              <p>Bạn có chắc chắn muốn xóa địa chỉ nhận hàng này không?</p>
              <div className="bg-white p-3 rounded-xl border border-stone-200 text-xs text-stone-700">
                <span className="font-bold text-stone-900 block">{addressToDelete.recipientName} ({addressToDelete.phoneNumber})</span>
                <p className="text-stone-500 mt-0.5">{addressToDelete.addressLine}, {addressToDelete.ward}, {addressToDelete.district}, {addressToDelete.city}</p>
              </div>
              <p className="text-[11px] text-red-600 font-medium">
                ⚠️ Địa chỉ bị xóa sẽ không thể khôi phục lại.
              </p>
            </div>
          ) : ''
        }
        onConfirm={() => {
          if (addressToDelete) {
            deleteSavedAddress(addressToDelete.id);
            setAddressToDelete(null);
          }
        }}
        onCancel={() => setAddressToDelete(null)}
      />
    </div>
  );
};
