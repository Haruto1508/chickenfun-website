import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  MapPin,
  Plus,
  Trash2,
  Ticket,
  Coins,
  CheckCircle2,
  X,
  CreditCard,
  Banknote,
  QrCode,
  ShieldCheck,
  Building,
  Home,
  Check,
  ShoppingBag
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { PaymentMethod, OrderType, AddressLabel } from '../../types';
import { CurrencyInput } from '../common/CurrencyInput';

export const CheckoutPage: React.FC = () => {
  const { t } = useTranslation();
  const {
    cart,
    cartSubtotal,
    cartTax,
    cartDeliveryFee,
    cartTotal,
    cartDiscount,
    voucherDiscountAmount,
    pointsDiscountAmount,
    potentialPointsEarned,
    updateCartItemQty,
    removeFromCart,
    clearCart,
    currentUser,
    vouchers,
    appliedVoucher,
    applyVoucher,
    removeVoucher,
    pointsToUse,
    setPointsToUse,
    savedAddresses,
    selectedAddressId,
    setSelectedAddressId,
    addSavedAddress,
    deleteSavedAddress,
    setDefaultSavedAddress,
    getSelectedDeliveryAddress,
    placeOrder,
    setActiveOrder,
    setCustomerView,
    goToCart,
    formatCurrency,
    showNotification,
    goToLogin,
    getLocalizedText
  } = useStore();

  const [orderType, setOrderType] = useState<OrderType>('DELIVERY');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
  const [driverNote, setDriverNote] = useState<string>('');

  // Unregistered / Manual address form fields
  const [manualName, setManualName] = useState<string>(currentUser?.name || '');
  const [manualPhone, setManualPhone] = useState<string>(currentUser?.phone || '');
  const [manualAddress, setManualAddress] = useState<string>('');

  // Add new address inline drawer / form state
  const [isAddingNewAddress, setIsAddingNewAddress] = useState<boolean>(false);
  const [newRecipientName, setNewRecipientName] = useState<string>(currentUser?.name || '');
  const [newPhone, setNewPhone] = useState<string>(currentUser?.phone || '');
  const [newAddressLine, setNewAddressLine] = useState<string>('');
  const [newWard, setNewWard] = useState<string>('');
  const [newDistrict, setNewDistrict] = useState<string>('');
  const [newCity, setNewCity] = useState<string>('TP. Hồ Chí Minh');
  const [newLabel, setNewLabel] = useState<AddressLabel>('HOME');
  const [saveForFuture, setSaveForFuture] = useState<boolean>(true);
  const [isDefaultNew, setIsDefaultNew] = useState<boolean>(false);

  // Voucher input state
  const [voucherInput, setVoucherInput] = useState<string>('');

  // Loyalty points toggle
  const [usePoints, setUsePoints] = useState<boolean>(pointsToUse > 0);

  const currentDeliveryFee = orderType === 'DELIVERY' ? cartDeliveryFee : 0;
  const finalTotal = Math.max(0, cartSubtotal + cartTax + currentDeliveryFee - cartDiscount);

  const selectedAddr = getSelectedDeliveryAddress();

  const handleApplyVoucher = (code: string) => {
    const res = applyVoucher(code);
    if (!res.success) {
      showNotification(res.message, 'warning');
    }
  };

  const handleSaveNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRecipientName.trim() || !newPhone.trim() || !newAddressLine.trim()) {
      showNotification(t('messages.validationRequired'), 'error');
      return;
    }

    if (currentUser) {
      const created = addSavedAddress({
        userId: currentUser.id,
        userPublicId: currentUser.publicId,
        recipientName: newRecipientName.trim(),
        phoneNumber: newPhone.trim(),
        addressLine: newAddressLine.trim(),
        ward: newWard.trim() || undefined,
        district: newDistrict.trim() || undefined,
        city: newCity.trim(),
        label: newLabel,
        isDefault: isDefaultNew
      });
      setSelectedAddressId(created.id);
    } else {
      // Guest mode - populate manual fields
      setManualName(newRecipientName);
      setManualPhone(newPhone);
      setManualAddress(
        `${newAddressLine}${newWard ? ', ' + newWard : ''}${newDistrict ? ', ' + newDistrict : ''}, ${newCity}`
      );
    }

    setIsAddingNewAddress(false);
  };

  const handlePlaceOrder = async () => {
    if (cart.length === 0) {
      showNotification(t('messages.cartEmptyWarning'), 'error');
      return;
    }

    let customerName = '';
    let customerPhone = '';
    let deliveryAddress = '';

    if (orderType === 'DELIVERY') {
      if (currentUser && selectedAddr) {
        customerName = selectedAddr.recipientName;
        customerPhone = selectedAddr.phoneNumber;
        deliveryAddress = `${selectedAddr.addressLine}${selectedAddr.ward ? ', ' + selectedAddr.ward : ''}${selectedAddr.district ? ', ' + selectedAddr.district : ''}, ${selectedAddr.city || 'TP. Hồ Chí Minh'}`;
      } else {
        if (!manualName.trim() || !manualPhone.trim() || !manualAddress.trim()) {
          showNotification(t('messages.validationRequired'), 'error');
          return;
        }
        customerName = manualName.trim();
        customerPhone = manualPhone.trim();
        deliveryAddress = manualAddress.trim();
      }
    } else {
      // Takeaway
      customerName = (currentUser ? currentUser.name : manualName) || 'Khách lấy món tại quầy';
      customerPhone = (currentUser ? currentUser.phone : manualPhone) || '';
      deliveryAddress = 'Lấy tại nhà hàng: 123 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh';
    }

    try {
      const order = await placeOrder({
        orderType,
        userPublicId: currentUser?.publicId,
        customerName,
        customerPhone,
        deliveryAddress,
        customerNote: driverNote.trim() || undefined,
        items: cart.map((item) => ({
          productPublicId: item.productPublicId || item.productId,
          productName: item.product.name,
          unitPrice: item.unitPrice,
          quantity: item.quantity,
          customizationNote: [
            item.customization.spiceLevel ? `Cay: ${item.customization.spiceLevel}` : '',
            item.customization.drink ? `Nước: ${item.customization.drink}` : '',
            item.customization.side ? `Món kèm: ${item.customization.side}` : '',
            item.customization.customerNote ? `Ghi chú: ${item.customization.customerNote}` : ''
          ]
            .filter(Boolean)
            .join(' | '),
          totalPrice: item.totalPrice
        })),
        subtotal: cartSubtotal,
        tax: cartTax,
        deliveryFee: currentDeliveryFee,
        discount: cartDiscount,
        voucherCode: appliedVoucher?.code,
        voucherDiscount: voucherDiscountAmount,
        pointsUsed: usePoints ? pointsToUse : 0,
        pointsDiscount: usePoints ? pointsDiscountAmount : 0,
        pointsEarned: potentialPointsEarned,
        totalAmount: finalTotal,
        paymentMethod,
        paymentStatus: paymentMethod === 'CARD' ? 'PAID' : 'PENDING'
      });

      clearCart();
      setActiveOrder(order);
      setCustomerView('order_success');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      showNotification('Không thể hoàn tất đơn hàng. Vui lòng thử lại!', 'error');
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-5 animate-in fade-in">
        <div className="w-16 h-16 rounded-2xl bg-stone-100 border border-stone-200 flex items-center justify-center mx-auto text-stone-400">
          <ShoppingBag className="w-7 h-7" />
        </div>
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-black text-stone-900">
            {t('checkoutPage.cartEmpty')}
          </h2>
          <p className="text-xs text-stone-500 max-w-md mx-auto leading-relaxed">
            {t('customer.emptyCartSub')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCustomerView('menu')}
          className="cursor-pointer inline-flex items-center gap-2 bg-[#D9383A] hover:bg-[#c42f31] text-white font-bold px-6 py-3 rounded-xl text-xs sm:text-sm shadow-xs transition active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('checkoutPage.backToMenu')}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
      {/* Top Header & Breadcrumbs */}
      <div className="flex items-center justify-between border-b border-stone-200/80 pb-4">
        <div>
          <button
            type="button"
            onClick={goToCart}
            className="cursor-pointer inline-flex items-center gap-2 text-xs font-bold text-stone-500 hover:text-[#D9383A] mb-1.5 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại giỏ hàng</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
            {t('checkoutPage.title')}
          </h1>
        </div>

        <div className="hidden sm:flex items-center gap-2 bg-stone-100 px-3.5 py-1.5 rounded-xl border border-stone-200 text-xs font-semibold text-stone-700">
          <span>{t('checkoutPage.deliveryNotice')}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Delivery Address & Cart Items */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. Receiving Method (Delivery vs Takeaway) */}
          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-2xs space-y-3">
            <label className="text-xs font-bold text-stone-800 uppercase tracking-wider block">
              {t('checkoutPage.deliveryType')}
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setOrderType('DELIVERY')}
                className={`cursor-pointer p-3.5 rounded-xl border-2 font-bold text-xs flex items-center justify-center gap-2 transition ${
                  orderType === 'DELIVERY'
                    ? 'border-[#D9383A] bg-red-50/40 text-[#D9383A]'
                    : 'border-stone-200 text-stone-600 hover:border-stone-300'
                }`}
              >
                <span>{t('checkoutPage.delivery')}</span>
              </button>

              <button
                type="button"
                onClick={() => setOrderType('TAKEAWAY')}
                className={`cursor-pointer p-3.5 rounded-xl border-2 font-bold text-xs flex items-center justify-center gap-2 transition ${
                  orderType === 'TAKEAWAY'
                    ? 'border-[#D9383A] bg-red-50/40 text-[#D9383A]'
                    : 'border-stone-200 text-stone-600 hover:border-stone-300'
                }`}
              >
                <span>{t('checkoutPage.takeaway')}</span>
              </button>
            </div>
          </div>

          {/* 2. Delivery Address Book Section */}
          {orderType === 'DELIVERY' && (
            <div className="bg-white p-6 rounded-[2rem] border border-stone-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-red-50 text-[#D9383A] flex items-center justify-center">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-black text-sm text-stone-900">
                      {t('address.savedAddressesTitle')}
                    </h3>
                    <p className="text-[11px] text-stone-500">
                      {t('address.savedAddressesSubtitle')}
                    </p>
                  </div>
                </div>

                {!isAddingNewAddress && (
                  <button
                    type="button"
                    onClick={() => setIsAddingNewAddress(true)}
                    className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-bold text-[#D9383A] bg-red-50 hover:bg-red-100/80 px-3 py-1.5 rounded-xl border border-red-200/60 transition shadow-2xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t('address.addNewAddress')}</span>
                  </button>
                )}
              </div>

              {/* Logged in with saved addresses */}
              {currentUser ? (
                <div className="space-y-3">
                  {(savedAddresses || []).length > 0 ? (
                    <div className="space-y-2.5">
                      {(savedAddresses || []).map((addr) => {
                        const isSelected = selectedAddressId === addr.id;
                        return (
                          <div
                            key={addr.id}
                            onClick={() => setSelectedAddressId(addr.id)}
                            className={`cursor-pointer p-4 rounded-2xl border-2 transition relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                              isSelected
                                ? 'border-[#D9383A] bg-red-50/40 ring-2 ring-[#D9383A]/10'
                                : 'border-stone-200 hover:border-stone-300 bg-stone-50/60'
                            }`}
                          >
                            <div className="space-y-1 flex-1">
                              <div className="flex items-center gap-2">
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-stone-200/80 text-stone-700">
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

                              {addr.notes && (
                                <div className="text-[11px] text-stone-400 italic">
                                  "{addr.notes}"
                                </div>
                              )}
                            </div>

                            {/* Select / Manage buttons */}
                            <div className="flex items-center gap-2 self-end sm:self-center">
                              {!addr.isDefault && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setDefaultSavedAddress(addr.id);
                                  }}
                                  className="cursor-pointer text-[10px] font-bold text-stone-500 hover:text-amber-800 hover:bg-amber-100 px-2 py-1 rounded-lg transition"
                                >
                                  {t('address.setDefault')}
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteSavedAddress(addr.id);
                                }}
                                className="cursor-pointer p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                                title={t('address.deleteAddress')}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>

                              <div
                                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition ${
                                  isSelected
                                    ? 'bg-[#D9383A] border-[#D9383A] text-white'
                                    : 'border-stone-300 bg-white'
                                }`}
                              >
                                {isSelected && <Check className="w-3.5 h-3.5" />}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-6 text-stone-400 text-xs">
                      {t('address.noSavedAddress')}
                    </div>
                  )}
                </div>
              ) : (
                /* Guest mode notification */
                <div className="p-4 bg-amber-50/80 rounded-2xl border border-amber-200/80 flex items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <div className="font-extrabold text-amber-950 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                      Đăng nhập để lưu sổ địa chỉ & nhận 5% điểm thưởng!
                    </div>
                    <div className="text-amber-900/80 text-[11px]">
                      Không cần nhập lại địa chỉ cho các đơn hàng tiếp theo.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={goToLogin}
                    className="cursor-pointer bg-[#D9383A] text-white px-3.5 py-1.5 rounded-xl font-bold text-xs shrink-0 shadow-2xs hover:bg-[#c42f31] transition"
                  >
                    Đăng nhập
                  </button>
                </div>
              )}

              {/* Inline Add New Address Form */}
              {isAddingNewAddress && (
                <form
                  onSubmit={handleSaveNewAddress}
                  className="bg-stone-50 p-5 rounded-2xl border border-stone-200/80 space-y-3.5 animate-in fade-in"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-stone-200">
                    <span className="font-bold text-xs text-stone-800">
                      {t('address.addNewAddress')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsAddingNewAddress(false)}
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

                  {currentUser && (
                    <div className="space-y-1.5 pt-1">
                      <label className="flex items-center gap-2 cursor-pointer text-xs text-stone-700">
                        <input
                          type="checkbox"
                          checked={saveForFuture}
                          onChange={(e) => setSaveForFuture(e.target.checked)}
                          className="w-4 h-4 text-[#D9383A] rounded border-stone-300 focus:ring-red-400"
                        />
                        <span>{t('address.saveForFuture')}</span>
                      </label>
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
                  )}

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingNewAddress(false)}
                      className="cursor-pointer px-4 py-2 bg-stone-200 hover:bg-stone-300 text-stone-700 rounded-xl text-xs font-bold transition"
                    >
                      Hủy bỏ
                    </button>
                    <button
                      type="submit"
                      className="cursor-pointer px-5 py-2 bg-[#D9383A] hover:bg-[#c42f31] text-white rounded-xl text-xs font-black shadow-xs transition"
                    >
                      Lưu và Chọn Địa Chỉ
                    </button>
                  </div>
                </form>
              )}

              {/* Guest Manual Entry when no address selected */}
              {!currentUser && !isAddingNewAddress && (
                <div className="space-y-3 pt-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-stone-600 mb-1 block">
                        {t('customer.fullName')} *
                      </label>
                      <input
                        type="text"
                        required
                        value={manualName}
                        onChange={(e) => setManualName(e.target.value)}
                        placeholder={t('customer.fullNamePlaceholder')}
                        className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:border-[#D9383A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-stone-600 mb-1 block">
                        {t('customer.phone')} *
                      </label>
                      <input
                        type="tel"
                        required
                        value={manualPhone}
                        onChange={(e) => setManualPhone(e.target.value)}
                        placeholder={t('customer.phonePlaceholder')}
                        className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:border-[#D9383A] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-stone-600 mb-1 block">
                      {t('customer.address')} *
                    </label>
                    <input
                      type="text"
                      required
                      value={manualAddress}
                      onChange={(e) => setManualAddress(e.target.value)}
                      placeholder={t('customer.addressPlaceholder')}
                      className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:border-[#D9383A] focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 3. Items in Order */}
          <div className="bg-white p-6 rounded-[2rem] border border-stone-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200/80 pb-3">
              <h3 className="font-black text-sm text-stone-900">
                {t('checkoutPage.cartItemsTitle')} ({cart.length})
              </h3>
              <button
                type="button"
                onClick={() => setCustomerView('menu')}
                className="cursor-pointer text-xs font-bold text-[#D9383A] hover:underline flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Thêm món khác</span>
              </button>
            </div>

            <div className="divide-y divide-stone-100">
              {cart.map((item) => (
                <div key={item.cartItemId} className="py-3.5 flex items-start justify-between gap-3">
                  <img
                    src={item.product.imageUrl}
                    alt={getLocalizedText(item.product.name)}
                    className="w-16 h-16 rounded-2xl object-cover border border-stone-200/80 shrink-0"
                  />

                  <div className="flex-1 min-w-0 space-y-1">
                    <h4 className="font-extrabold text-xs text-stone-900 truncate">
                      {getLocalizedText(item.product.name)}
                    </h4>

                    {/* Customizations tags */}
                    <div className="flex flex-wrap gap-1 text-[10px] text-stone-500">
                      {item.customization.spiceLevel && (
                        <span className="bg-red-50 text-[#D9383A] px-2 py-0.5 rounded-md font-bold">
                          {item.customization.spiceLevel === 'hot' ? 'Cay giòn' : item.customization.spiceLevel === 'extraHot' ? 'Siêu cay' : 'Không cay'}
                        </span>
                      )}
                      {item.customization.drink && (
                        <span className="bg-amber-50 text-amber-800 px-2 py-0.5 rounded-md">
                          {item.customization.drink}
                        </span>
                      )}
                      {item.customization.side && (
                        <span className="bg-stone-100 text-stone-700 px-2 py-0.5 rounded-md">
                          {item.customization.side}
                        </span>
                      )}
                      {item.customization.customerNote && (
                        <span className="italic text-stone-400">
                          "{item.customization.customerNote}"
                        </span>
                      )}
                    </div>

                    <div className="text-xs font-black text-[#D9383A]">
                      {formatCurrency(item.unitPrice)}
                    </div>
                  </div>

                  {/* Quantity & Delete Controls */}
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 bg-stone-100 p-1 rounded-xl border border-stone-200/80">
                      <button
                        type="button"
                        onClick={() => updateCartItemQty(item.cartItemId, -1)}
                        className="cursor-pointer w-6 h-6 rounded-lg bg-white hover:bg-stone-200 text-stone-700 flex items-center justify-center font-bold text-xs"
                      >
                        -
                      </button>
                      <span className="w-5 text-center font-black text-xs">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartItemQty(item.cartItemId, 1)}
                        className="cursor-pointer w-6 h-6 rounded-lg bg-white hover:bg-stone-200 text-stone-700 flex items-center justify-center font-bold text-xs"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.cartItemId)}
                      className="cursor-pointer p-1.5 text-stone-400 hover:text-red-600 transition"
                      title="Xóa món"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Special Instructions for Driver */}
            <div className="pt-2">
              <label className="text-[11px] font-bold text-stone-600 mb-1 block">
                {t('address.deliveryNotes')}
              </label>
              <textarea
                rows={2}
                value={driverNote}
                onChange={(e) => setDriverNote(e.target.value)}
                placeholder={t('address.deliveryNotesPlaceholder')}
                className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:border-[#D9383A] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Vouchers, Loyalty Points, Pricing & Payment */}
        <div className="lg:col-span-5 space-y-6">
          {/* 1. Voucher & Promo Code */}
          <div className="bg-white p-5 rounded-[2rem] border border-stone-200/80 shadow-xs space-y-3">
            <div className="flex items-center gap-2">
              <Ticket className="w-4 h-4 text-[#D9383A]" />
              <h3 className="font-black text-xs text-stone-800 uppercase tracking-wider">
                {t('voucher.title')}
              </h3>
            </div>

            {/* Input & Apply form */}
            <div className="flex gap-2">
              <input
                type="text"
                value={voucherInput}
                onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                placeholder={t('voucher.inputPlaceholder')}
                className="flex-1 px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs uppercase font-mono focus:border-[#D9383A] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  if (voucherInput.trim()) {
                    handleApplyVoucher(voucherInput.trim());
                    setVoucherInput('');
                  }
                }}
                className="cursor-pointer bg-stone-900 hover:bg-stone-800 text-white px-4 py-2 rounded-xl font-bold text-xs transition"
              >
                {t('voucher.applyBtn')}
              </button>
            </div>

            {/* Applied Voucher Pill */}
            {appliedVoucher && (
              <div className="bg-emerald-50 border border-emerald-200 p-2.5 rounded-xl flex items-center justify-between text-xs animate-in fade-in">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <div>
                    <span className="font-mono font-black text-emerald-800">
                      {appliedVoucher.code}
                    </span>
                    <span className="text-[11px] text-emerald-700 ml-1.5 font-bold">
                      (-{formatCurrency(voucherDiscountAmount)})
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={removeVoucher}
                  className="cursor-pointer text-stone-400 hover:text-red-600 p-1 rounded-lg"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Quick Available Vouchers Chips */}
            <div className="pt-1">
              <div className="text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-1.5">
                Voucher có sẵn:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {vouchers.slice(0, 3).map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => handleApplyVoucher(v.code)}
                    className="cursor-pointer text-[10px] font-bold font-mono px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 transition"
                  >
                    + {v.code}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 2. Loyalty Points Redemption */}
          <div className="bg-white p-5 rounded-[2rem] border border-stone-200/80 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Coins className="w-4 h-4 text-amber-600" />
                <h3 className="font-black text-xs text-stone-800 uppercase tracking-wider">
                  {t('points.title')}
                </h3>
              </div>
              {currentUser && (
                <span className="text-xs font-mono font-black text-[#D9383A] bg-red-50 px-2 py-0.5 rounded-lg border border-red-200">
                  {currentUser.points.toLocaleString()} pts ({formatCurrency(currentUser.points)})
                </span>
              )}
            </div>

            {currentUser ? (
              <div className="space-y-2.5">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-stone-800">
                  <input
                    type="checkbox"
                    checked={usePoints}
                    onChange={(e) => {
                      setUsePoints(e.target.checked);
                      if (!e.target.checked) setPointsToUse(0);
                    }}
                    className="w-4 h-4 text-[#D9383A] rounded border-stone-300 focus:ring-red-400"
                  />
                  <span>{t('points.usePointsCheckbox')}</span>
                </label>

                {usePoints && (
                  <div className="space-y-2 pt-1 animate-in fade-in">
                    <div className="flex items-center gap-2">
                      <div className="flex-1">
                        <CurrencyInput
                          value={pointsToUse}
                          onChange={(val) => setPointsToUse(Math.min(currentUser.points, val))}
                          max={currentUser.points}
                          placeholder="Nhập số điểm cần dùng..."
                          unit="pts"
                          inputClassName="!py-2 !text-xs"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setPointsToUse(Math.min(currentUser.points, cartSubtotal))}
                        className="cursor-pointer bg-amber-100 hover:bg-amber-200 text-amber-900 px-3 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap"
                      >
                        {t('points.quickUseMax')}
                      </button>
                    </div>

                    {pointsToUse > 0 && (
                      <div className="flex justify-between items-center text-[11px] text-green-700 font-bold bg-green-50 px-2.5 py-1.5 rounded-xl border border-green-200">
                        <span>Quy đổi giảm trừ:</span>
                        <span className="font-mono text-xs">-{formatCurrency(pointsToUse)}</span>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setPointsToUse(Math.min(currentUser.points, 5000))}
                        className="cursor-pointer flex-1 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 text-[10px] font-bold rounded-lg transition"
                      >
                        {t('points.quickUse5k')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPointsToUse(Math.min(currentUser.points, 10000))}
                        className="cursor-pointer flex-1 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 text-[10px] font-bold rounded-lg transition"
                      >
                        {t('points.quickUse10k')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-xs text-stone-500">
                Đăng nhập tài khoản Google để sử dụng điểm thưởng đã tích lũy.
              </div>
            )}
          </div>

          {/* 3. Payment Method */}
          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-2xs space-y-3">
            <h3 className="font-bold text-xs text-stone-800 uppercase tracking-wider">
              {t('checkoutPage.paymentTitle')}
            </h3>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('CASH')}
                className={`cursor-pointer w-full p-3 rounded-xl border transition flex items-center justify-between text-left ${
                  paymentMethod === 'CASH'
                    ? 'border-[#D9383A] bg-red-50/40 text-stone-900 font-bold'
                    : 'border-stone-200 hover:border-stone-300 text-stone-600'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Banknote className="w-4 h-4 text-stone-700" />
                  <span className="text-xs">{t('checkoutPage.paymentCod')}</span>
                </div>
                {paymentMethod === 'CASH' && <Check className="w-4 h-4 text-[#D9383A]" />}
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('QR_TRANSFER')}
                className={`cursor-pointer w-full p-3 rounded-xl border transition flex items-center justify-between text-left ${
                  paymentMethod === 'QR_TRANSFER'
                    ? 'border-[#D9383A] bg-red-50/40 text-stone-900 font-bold'
                    : 'border-stone-200 hover:border-stone-300 text-stone-600'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <QrCode className="w-4 h-4 text-stone-700" />
                  <div>
                    <span className="text-xs block">{t('checkoutPage.paymentQr')}</span>
                    <span className="text-[10px] font-normal text-stone-500">
                      Quét VietQR tự động xác nhận qua SePay
                    </span>
                  </div>
                </div>
                {paymentMethod === 'QR_TRANSFER' && <Check className="w-4 h-4 text-[#D9383A]" />}
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('CARD')}
                className={`cursor-pointer w-full p-3 rounded-xl border transition flex items-center justify-between text-left ${
                  paymentMethod === 'CARD'
                    ? 'border-[#D9383A] bg-red-50/40 text-stone-900 font-bold'
                    : 'border-stone-200 hover:border-stone-300 text-stone-600'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <CreditCard className="w-4 h-4 text-stone-700" />
                  <span className="text-xs">{t('checkoutPage.paymentCard')}</span>
                </div>
                {paymentMethod === 'CARD' && <Check className="w-4 h-4 text-[#D9383A]" />}
              </button>
            </div>
          </div>

          {/* 4. Price Breakdown & Submit */}
          <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
            <h3 className="font-black text-xs text-stone-900 uppercase tracking-wider border-b border-stone-100 pb-2">
              {t('customer.orderSummary')}
            </h3>

            <div className="space-y-2 text-xs text-stone-600">
              <div className="flex justify-between">
                <span>{t('customer.subtotal')}</span>
                <span className="font-bold text-stone-900">{formatCurrency(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>{t('customer.deliveryFee')}</span>
                <span className="font-bold text-stone-900">
                  {orderType === 'DELIVERY' ? formatCurrency(cartDeliveryFee) : t('customer.freeDelivery')}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Thuế VAT (8%)</span>
                <span className="font-bold text-stone-900">{formatCurrency(cartTax)}</span>
              </div>

              {voucherDiscountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>{t('voucher.discountAmount')}</span>
                  <span>-{formatCurrency(voucherDiscountAmount)}</span>
                </div>
              )}

              {usePoints && pointsDiscountAmount > 0 && (
                <div className="flex justify-between text-amber-700 font-bold">
                  <span>{t('points.pointsDiscount')} ({pointsToUse} pts)</span>
                  <span>-{formatCurrency(pointsDiscountAmount)}</span>
                </div>
              )}

              <div className="pt-3 border-t border-stone-200 flex justify-between items-baseline">
                <span className="text-sm font-extrabold text-stone-900">
                  {t('customer.total')}
                </span>
                <span className="text-2xl font-black text-[#D9383A] tracking-tight">
                  {formatCurrency(finalTotal)}
                </span>
              </div>
            </div>

            {/* Loyalty points gift celebration with clean lines */}
            <div className="bg-amber-50/80 border border-amber-200/80 p-3 rounded-xl flex items-center justify-between text-xs text-amber-950">
              <span className="font-medium">Tích điểm thưởng đơn này:</span>
              <span className="font-black font-mono text-[#D9383A]">+{potentialPointsEarned.toLocaleString()} pts (5%)</span>
            </div>

            <button
              type="button"
              onClick={handlePlaceOrder}
              className="cursor-pointer w-full py-3.5 px-6 bg-[#D9383A] hover:bg-[#c42f31] text-white font-black rounded-xl text-xs sm:text-sm tracking-wide shadow-sm transition active:scale-98 flex items-center justify-center gap-2"
            >
              <span>{t('checkoutPage.placeOrder')} ({formatCurrency(finalTotal)})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
