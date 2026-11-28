import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  SlidersHorizontal,
  Utensils,
  Clock,
  UserCheck,
  Ticket,
  UserPlus,
  Bell,
  Package,
  Truck,
  CheckCircle2,
  Printer,
  ShoppingBag,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Product, CartItem, CartCustomization, OrderType, Order, OrderStatus, User, Voucher } from '../../types';
import { ItemDetailModal } from '../customer/ItemDetailModal';
import { PaymentModal } from './PaymentModal';
import { ReceiptModal } from './ReceiptModal';
import { MockStorage } from '../../mock/mockStorage';
import { useDragScroll } from '../../hooks/useDragScroll';

export const POSTerminal: React.FC = () => {
  const { t } = useTranslation();
  const {
    canScrollLeft: canScrollCategoriesLeft,
    canScrollRight: canScrollCategoriesRight,
    scrollLeft: scrollCategoriesLeft,
    scrollRight: scrollCategoriesRight,
    isDragging: isDraggingCategory,
    dragProps: categoryDragProps,
  } = useDragScroll<HTMLDivElement>();

  const {
    canScrollLeft: canScrollOnlineTabsLeft,
    canScrollRight: canScrollOnlineTabsRight,
    scrollLeft: scrollOnlineTabsLeft,
    scrollRight: scrollOnlineTabsRight,
    isDragging: isDraggingOnlineTabs,
    dragProps: onlineTabsDragProps,
  } = useDragScroll<HTMLDivElement>();
  const {
    products,
    categories,
    selectedCategory,
    setSelectedCategory,
    vouchers,
    orders,
    updateOrderStatus,
    getLocalizedText,
    formatCurrency,
    showNotification
  } = useStore();

  // POS vs Online Orders Tab
  const [activePosTab, setActivePosTab] = useState<'pos' | 'online'>('pos');
  const [onlineStatusFilter, setOnlineStatusFilter] = useState<string>('all');
  const [onlineSearch, setOnlineSearch] = useState<string>('');

  const [posSearch, setPosSearch] = useState<string>('');
  const [orderType, setOrderType] = useState<OrderType>('DINE_IN');
  const [customerSearch, setCustomerSearch] = useState<string>('');
  const [linkedMember, setLinkedMember] = useState<User | null>(null);
  const [customerName, setCustomerName] = useState<string>('Khách lẻ / Bàn 01');
  const [ticketItems, setTicketItems] = useState<CartItem[]>([]);
  const [customizingProduct, setCustomizingProduct] = useState<Product | null>(null);

  // Voucher & Points on POS
  const [posVoucherCode, setPosVoucherCode] = useState<string>('');
  const [appliedPosVoucher, setAppliedPosVoucher] = useState<Voucher | null>(null);
  const [posPointsToUse, setPosPointsToUse] = useState<number>(0);

  // Modals
  const [isPaymentOpen, setIsPaymentOpen] = useState<boolean>(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  // Filter products by category & search
  const filteredProducts = products.filter((p) => {
    const matchCategory = selectedCategory === 'all' || p.categoryId === selectedCategory;
    const matchSearch =
      !posSearch.trim() ||
      p.code.toLowerCase().includes(posSearch.toLowerCase()) ||
      p.name.vi.toLowerCase().includes(posSearch.toLowerCase()) ||
      p.name.en.toLowerCase().includes(posSearch.toLowerCase()) ||
      p.name.ko.toLowerCase().includes(posSearch.toLowerCase());
    return matchCategory && matchSearch;
  });

  // Ticket calculations
  const subtotal = ticketItems.reduce((sum, item) => sum + item.totalPrice, 0);
  const tax = Math.round(subtotal * 0.08); // 8% VAT

  // Voucher discount
  let voucherDiscount = 0;
  if (appliedPosVoucher && subtotal >= appliedPosVoucher.minOrderAmount) {
    if (appliedPosVoucher.discountType === 'PERCENT') {
      const disc = Math.round((subtotal * appliedPosVoucher.discountValue) / 100);
      voucherDiscount = appliedPosVoucher.maxDiscount
        ? Math.min(disc, appliedPosVoucher.maxDiscount)
        : disc;
    } else {
      voucherDiscount = appliedPosVoucher.discountValue;
    }
  }

  // Points discount: 100 pt = 100 VND (1 pt = 1 VND)
  const maxAllowablePoints = Math.max(0, subtotal + tax - voucherDiscount);
  const safePoints = Math.min(posPointsToUse, maxAllowablePoints);
  const pointsDiscount = safePoints;

  const totalDue = Math.max(0, subtotal + tax - voucherDiscount - pointsDiscount);

  // Online orders receiving for cashier
  const onlineOrders = orders.filter(
    (o) => o.orderType === 'DELIVERY' || o.orderType === 'TAKEAWAY'
  );
  const pendingOnlineCount = onlineOrders.filter((o) => o.status === 'PENDING').length;

  const filteredOnlineOrders = onlineOrders.filter((order) => {
    const matchStatus = onlineStatusFilter === 'all' || order.status === onlineStatusFilter;
    const matchSearch =
      !onlineSearch.trim() ||
      (order.orderNumber && order.orderNumber.toLowerCase().includes(onlineSearch.toLowerCase())) ||
      (order.customerName && order.customerName.toLowerCase().includes(onlineSearch.toLowerCase())) ||
      (order.customerPhone && order.customerPhone.includes(onlineSearch.trim()));
    return matchStatus && matchSearch;
  });

  const handleAcceptOnlineOrder = async (order: Order) => {
    await updateOrderStatus(order.id, 'PREPARING');
    showNotification(`Thu ngân đã nhận đơn hàng ${order.orderNumber} - Bắt đầu làm món!`, 'success');
  };

  const handleAdvanceOnlineOrder = async (order: Order, nextStatus: OrderStatus, label: string) => {
    await updateOrderStatus(order.id, nextStatus);
    showNotification(`Đơn hàng ${order.orderNumber} đã chuyển sang "${label}"!`, 'info');
  };

  const getOrderStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'PENDING':
        return { label: 'Chờ tiếp nhận', classes: 'bg-amber-50 text-amber-700 border-amber-200' };
      case 'PREPARING':
        return { label: 'Bếp đang làm', classes: 'bg-orange-50 text-orange-700 border-orange-200' };
      case 'READY':
        return { label: 'Sẵn sàng giao', classes: 'bg-blue-50 text-blue-700 border-blue-200' };
      case 'DELIVERING':
        return { label: 'Đang giao hàng', classes: 'bg-purple-50 text-purple-700 border-purple-200' };
      case 'COMPLETED':
        return { label: 'Đã hoàn tất', classes: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
      case 'CANCELLED':
        return { label: 'Đã hủy', classes: 'bg-red-50 text-red-700 border-red-200' };
      default:
        return { label: status, classes: 'bg-stone-100 text-stone-700 border-stone-200' };
    }
  };

  // Member search
  const handleLookupMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerSearch.trim()) return;
    const user = MockStorage.findUserByPhoneOrPublicId(customerSearch.trim());
    if (user) {
      setLinkedMember(user);
      setCustomerName(user.name);
      showNotification(
        t('seller.memberFound', { name: user.name, points: user.points.toLocaleString() }),
        'success'
      );
    } else {
      showNotification('Không tìm thấy thành viên với SĐT hoặc Public ID này', 'warning');
    }
  };

  const handleApplyVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = posVoucherCode.trim().toUpperCase();
    if (!cleanCode) {
      showNotification('Vui lòng nhập mã voucher trước khi bấm Áp dụng', 'warning', 'Chưa nhập mã');
      return;
    }
    if (ticketItems.length === 0 || subtotal <= 0) {
      showNotification('Vui lòng thêm món ăn vào đơn hàng trước khi áp dụng voucher', 'warning', 'Hóa đơn trống');
      return;
    }
    if (appliedPosVoucher && appliedPosVoucher.code.toUpperCase() === cleanCode) {
      showNotification(`Mã voucher ${cleanCode} đã được áp dụng trong đơn này`, 'info', 'Đã áp dụng');
      return;
    }
    const found = vouchers.find(
      (v) => v.code.toUpperCase() === cleanCode
    );
    if (!found) {
      showNotification(`Mã voucher "${cleanCode}" không tồn tại trên hệ thống!`, 'error', 'Mã không tồn tại');
      return;
    }
    if (!found.isActive) {
      showNotification(`Mã voucher "${found.code}" hiện đang tạm ngừng hoạt động!`, 'error', 'Voucher tạm khóa');
      return;
    }
    if (found.expiresAt && new Date(found.expiresAt) < new Date()) {
      showNotification(`Mã voucher "${found.code}" đã quá hạn sử dụng!`, 'error', 'Voucher hết hạn');
      return;
    }
    if (subtotal < found.minOrderAmount) {
      showNotification(
        `Đơn hàng chưa đạt giá trị tối thiểu ${formatCurrency(found.minOrderAmount)} để áp dụng voucher này!`,
        'warning',
        'Chưa đủ điều kiện'
      );
      return;
    }
    setAppliedPosVoucher(found);
    setPosVoucherCode('');
    showNotification(t('messages.voucherApplied', { code: found.code }), 'success', 'Áp dụng thành công');
  };

  // Add product to ticket
  const handleAddProduct = (product: Product, customization: CartCustomization = {}) => {
    if (!product.inStock) {
      showNotification(t('customer.soldOut'), 'warning');
      return;
    }

    setTicketItems((prev) => {
      const customKey = JSON.stringify(customization);
      const existingIdx = prev.findIndex(
        (item) => item.productId === product.id && JSON.stringify(item.customization) === customKey
      );

      let extra = 0;
      if (customization.spiceLevel === 'extraHot') extra += 5000;
      if (customization.drink === 'peachTea') extra += 5000;
      if (customization.side === 'pie') extra += 15000;
      const unitPrice = product.price + extra;

      if (existingIdx > -1) {
        const copy = [...prev];
        const updatedQty = copy[existingIdx].quantity + 1;
        copy[existingIdx] = {
          ...copy[existingIdx],
          quantity: updatedQty,
          totalPrice: updatedQty * unitPrice
        };
        return copy;
      }

      const newItem: CartItem = {
        cartItemId: `pos_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        productId: product.id,
        productPublicId: product.publicId || product.id,
        product,
        quantity: 1,
        customization,
        unitPrice,
        totalPrice: unitPrice
      };
      return [...prev, newItem];
    });
  };

  const handleUpdateQty = (cartItemId: string, delta: number) => {
    setTicketItems((prev) =>
      prev
        .map((item) => {
          if (item.cartItemId === cartItemId) {
            const nextQty = item.quantity + delta;
            if (nextQty <= 0) return null;
            return {
              ...item,
              quantity: nextQty,
              totalPrice: nextQty * item.unitPrice
            };
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const handleRemoveItem = (cartItemId: string) => {
    setTicketItems((prev) => prev.filter((i) => i.cartItemId !== cartItemId));
  };

  const handleClearOrder = () => {
    setTicketItems([]);
    setCustomerName('Khách lẻ / Bàn 01');
    setLinkedMember(null);
    setAppliedPosVoucher(null);
    setPosPointsToUse(0);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col max-w-7xl w-full mx-auto p-2 sm:p-3 overflow-hidden">
      {/* POS Operational Control Toolbar */}
      <div className="bg-white rounded-2xl p-2 sm:p-2.5 px-3 sm:px-4 shadow-sm border border-[#EFE9DE] flex flex-wrap items-center justify-between gap-2 mb-2 shrink-0">
        {/* Navigation Tabs: In-Store vs Online Orders */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActivePosTab('pos')}
            className={`cursor-pointer px-3.5 py-1.5 rounded-xl text-xs font-black transition flex items-center gap-1.5 ${
              activePosTab === 'pos'
                ? 'bg-[#1F1D1A] text-white shadow-xs'
                : 'bg-[#FAF7F2] hover:bg-[#F0EBE1] text-[#736B63]'
            }`}
          >
            <Utensils className="w-3.5 h-3.5" />
            <span>Bán Tại Quầy</span>
          </button>

          <button
            type="button"
            onClick={() => setActivePosTab('online')}
            className={`cursor-pointer relative px-3.5 py-1.5 rounded-xl text-xs font-black transition flex items-center gap-1.5 ${
              activePosTab === 'online'
                ? 'bg-[#D9383A] text-white shadow-xs'
                : 'bg-[#FFF1F0] hover:bg-[#FFE4E6] text-[#D9383A] border border-[#FECDD3]'
            }`}
          >
            <Bell className={`w-3.5 h-3.5 ${pendingOnlineCount > 0 ? 'animate-bounce' : ''}`} />
            <span>Đơn Khách Online</span>
            {pendingOnlineCount > 0 && (
              <span className="bg-[#D9383A] text-white text-[10px] font-black px-1.5 py-0.2 rounded-full min-w-[18px] text-center shadow-xs">
                {pendingOnlineCount}
              </span>
            )}
          </button>
        </div>

        {/* Order Type Chips (Visible when in POS mode) */}
        {activePosTab === 'pos' && (
          <div className="bg-[#F5F1E9] p-1 rounded-xl flex items-center gap-1 border border-[#EAE3D6]">
            {(['DINE_IN', 'TAKEAWAY', 'DELIVERY'] as OrderType[]).map((type) => (
              <button
                key={type}
                onClick={() => setOrderType(type)}
                className={`cursor-pointer px-3 py-1 rounded-lg text-xs font-bold transition duration-200 ${
                  orderType === type
                    ? 'bg-white text-[#D9383A] shadow-xs'
                    : 'text-[#736B63] hover:text-[#1F1D1A]'
                }`}
              >
                {t(`seller.${type === 'DINE_IN' ? 'dineIn' : type === 'TAKEAWAY' ? 'takeaway' : 'delivery'}`)}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Alert banner for pending online orders */}
      {pendingOnlineCount > 0 && activePosTab === 'pos' && (
        <div className="mb-2 p-2 px-3 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between gap-2 text-xs text-[#D9383A] animate-pulse shadow-2xs shrink-0">
          <div className="flex items-center gap-2 font-bold">
            <span className="w-2 h-2 rounded-full bg-[#D9383A] animate-ping" />
            <Bell className="w-3.5 h-3.5" />
            <span>Có {pendingOnlineCount} đơn khách đặt online mới đang chờ thu ngân tiếp nhận!</span>
          </div>
          <button
            type="button"
            onClick={() => setActivePosTab('online')}
            className="cursor-pointer bg-[#D9383A] hover:bg-[#c42f31] text-white px-3 py-1 rounded-lg font-black text-xs transition shadow-2xs"
          >
            Mở Đơn Online Ngay →
          </button>
        </div>
      )}

      {activePosTab === 'pos' ? (
        /* POS Main Grid: 2 Columns - 100% height, flex-1 min-h-0 */
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 overflow-hidden">
          {/* Left Column: Product Search & Quick Tap Catalog (7 cols) */}
          <div className="lg:col-span-7 flex flex-col min-h-0 h-full overflow-hidden space-y-2">
            {/* Search & Category Pills */}
            <div className="bg-white rounded-2xl p-2.5 shadow-sm border border-[#EFE9DE] space-y-2 shrink-0">
              <div className="relative">
                <Search className="w-4 h-4 text-[#A39B91] absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={posSearch}
                  onChange={(e) => setPosSearch(e.target.value)}
                  placeholder={t('seller.searchPlaceholder')}
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#FAF7F2] border border-[#EFE9DE] rounded-xl focus:border-[#D9383A] focus:outline-none"
                />
              </div>

              <div className="relative flex items-center group">
                {canScrollCategoriesLeft && (
                  <button
                    type="button"
                    onClick={scrollCategoriesLeft}
                    className="cursor-pointer absolute -left-1.5 z-10 w-6 h-6 rounded-full bg-white/95 shadow-md border border-[#EFE9DE] flex items-center justify-center text-[#736B63] hover:text-[#D9383A] transition active:scale-90"
                    title="Cuộn sang trái"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                )}

                <div
                  {...categoryDragProps}
                  className={`flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar scrollbar-none select-none touch-pan-x w-full ${
                    isDraggingCategory ? 'cursor-grabbing' : 'cursor-grab'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('all')}
                    className={`shrink-0 cursor-pointer px-3.5 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 select-none ${
                      selectedCategory === 'all'
                        ? 'bg-[#D9383A] text-white shadow-xs'
                        : 'bg-[#FAF7F2] text-[#736B63] hover:text-[#1F1D1A] hover:bg-[#F2ECE1]'
                    }`}
                  >
                    {t('customer.all')}
                  </button>
                  {categories.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedCategory(c.id)}
                      className={`shrink-0 cursor-pointer px-3.5 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 select-none ${
                        selectedCategory === c.id
                          ? 'bg-[#D9383A] text-white shadow-xs'
                          : 'bg-[#FAF7F2] text-[#736B63] hover:text-[#1F1D1A] hover:bg-[#F2ECE1]'
                      }`}
                    >
                      {getLocalizedText(c.name)}
                    </button>
                  ))}
                </div>

                {canScrollCategoriesRight && (
                  <button
                    type="button"
                    onClick={scrollCategoriesRight}
                    className="cursor-pointer absolute -right-1.5 z-10 w-6 h-6 rounded-full bg-white/95 shadow-md border border-[#EFE9DE] flex items-center justify-center text-[#736B63] hover:text-[#D9383A] transition active:scale-90"
                    title="Cuộn sang phải"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Product Grid - Scrolls internally */}
            <div className="flex-1 min-h-0 overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-3 gap-2 auto-rows-max">
            {filteredProducts.map((p) => (
              <div
                key={p.id}
                onClick={() => handleAddProduct(p)}
                className={`cursor-pointer bg-white rounded-xl border p-2 flex flex-col justify-between shadow-2xs hover:shadow-md transition-all duration-200 relative group ${
                  p.inStock
                    ? 'border-[#EFE9DE] hover:border-[#FADCA8]'
                    : 'opacity-50 border-gray-200 pointer-events-none'
                }`}
              >
                <div className="relative h-20 sm:h-22 rounded-lg overflow-hidden bg-[#FAF7F2] mb-1.5">
                  <img
                    src={p.imageUrl}
                    alt={getLocalizedText(p.name)}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <span className="absolute top-1 left-1 bg-black/60 text-white text-[9px] font-mono font-bold px-1.5 py-0.5 rounded backdrop-blur-xs">
                    {p.code}
                  </span>
                  {p.isSpicy && (
                    <span className="absolute top-1 right-1 bg-[#D9383A] text-white text-[8px] font-black uppercase px-1.5 py-0.5 rounded shadow-xs tracking-wider">
                      CAY
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-xs font-bold text-[#1F1D1A] line-clamp-1 group-hover:text-[#D9383A] transition">
                    {getLocalizedText(p.name)}
                  </h3>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs font-black text-[#D9383A]">
                      {formatCurrency(p.price)}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCustomizingProduct(p);
                      }}
                      className="cursor-pointer p-1 rounded-lg bg-[#FAF7F2] hover:bg-[#FFF1F0] text-[#736B63] hover:text-[#D9383A] transition"
                      title={t('customizer.title')}
                    >
                      <SlidersHorizontal className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Active Ticket & Member Lookup (5 cols) */}
        <div className="lg:col-span-5 flex flex-col min-h-0 h-full overflow-hidden">
          <div className="bg-white rounded-2xl p-3 shadow-sm border border-[#EFE9DE] flex-1 min-h-0 flex flex-col justify-between overflow-hidden">
            <div className="flex flex-col min-h-0 flex-1 overflow-hidden">
              {/* Ticket Header */}
              <div className="flex items-center justify-between pb-2 border-b border-[#F5F1E9] shrink-0">
                <h2 className="font-black text-xs sm:text-sm text-[#1F1D1A] uppercase tracking-wide flex items-center gap-1.5">
                  <Utensils className="w-3.5 h-3.5 text-[#D9383A]" />
                  {t('seller.activeTicket')}
                </h2>
                <span className="text-[11px] font-bold text-[#736B63] bg-[#FAF7F2] px-2 py-0.5 rounded-full">
                  {ticketItems.length} món
                </span>
              </div>

              {/* Member Lookup Box (Phone or Public ID) */}
              <div className="pt-2 shrink-0">
                <form onSubmit={handleLookupMember} className="flex gap-1.5">
                  <input
                    type="text"
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    placeholder={t('seller.customerPlaceholder')}
                    className="flex-1 text-xs px-2.5 py-1.5 bg-[#FAF7F2] border border-[#EFE9DE] rounded-xl focus:border-[#D9383A] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="cursor-pointer bg-[#F5F1E9] hover:bg-[#EFE9DE] text-[#1F1D1A] px-2.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1"
                  >
                    <UserPlus className="w-3 h-3" />
                    <span>{t('seller.customerLookup')}</span>
                  </button>
                </form>

                {linkedMember ? (
                  <div className="mt-1.5 p-2 bg-[#FEF6E9] rounded-xl border border-[#FADCA8] flex items-center justify-between text-xs">
                    <div>
                      <div className="font-black text-[#7A3E00]">{linkedMember.name}</div>
                      <div className="text-[10px] text-[#A6600B] font-mono">
                        Public ID: {linkedMember.publicId}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-black text-[#D9383A] text-xs">
                        {linkedMember.points.toLocaleString()} pts
                      </span>
                    </div>
                  </div>
                ) : (
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="mt-1.5 w-full text-xs font-semibold px-2.5 py-1 bg-[#FAF7F2] border border-[#EFE9DE] rounded-xl focus:outline-none text-[#736B63]"
                  />
                )}
              </div>

              {/* Ticket Lines - Scrolls internally when items exceed space */}
              <div className="flex-1 min-h-0 overflow-y-auto space-y-1.5 pr-1 my-1.5">
                {ticketItems.length === 0 ? (
                  <div className="text-center py-6 text-[#A39B91] space-y-1">
                    <p className="text-xs font-bold">{t('seller.ticketEmpty')}</p>
                    <p className="text-[11px] text-[#A39B91]">{t('seller.ticketEmptySub')}</p>
                  </div>
                ) : (
                  ticketItems.map((item) => (
                    <div
                      key={item.cartItemId}
                      className="p-2 rounded-xl bg-[#FAF7F2] border border-[#EFE9DE] flex items-center justify-between gap-1.5"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#1F1D1A] truncate">
                            {getLocalizedText(item.product.name)}
                          </span>
                          <span className="text-xs font-black text-[#D9383A]">
                            {formatCurrency(item.totalPrice)}
                          </span>
                        </div>
                        {item.customization.customerNote && (
                          <div className="text-[10px] text-amber-800 italic truncate">
                            *{item.customization.customerNote}
                          </div>
                        )}
                        <div className="text-[10px] text-[#736B63]">
                          {formatCurrency(item.unitPrice)} x {item.quantity}
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleUpdateQty(item.cartItemId, -1)}
                          className="cursor-pointer p-1 bg-white border border-[#EFE9DE] rounded-md hover:bg-[#FAF7F2] text-[#736B63]"
                        >
                          <Minus className="w-2.5 h-2.5" />
                        </button>
                        <span className="text-xs font-bold px-1">{item.quantity}</span>
                        <button
                          onClick={() => handleUpdateQty(item.cartItemId, 1)}
                          className="cursor-pointer p-1 bg-white border border-[#EFE9DE] rounded-md hover:bg-[#FAF7F2] text-[#736B63]"
                        >
                          <Plus className="w-2.5 h-2.5" />
                        </button>
                        <button
                          onClick={() => handleRemoveItem(item.cartItemId)}
                          className="cursor-pointer p-1 text-[#A39B91] hover:text-[#D9383A] transition ml-0.5"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Voucher & Loyalty Points on POS */}
            <div className="space-y-1.5 border-t border-[#F5F1E9] pt-2 text-xs shrink-0">
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={posVoucherCode}
                  onChange={(e) => setPosVoucherCode(e.target.value)}
                  placeholder="Mã Voucher..."
                  className="flex-1 px-2.5 py-1 text-xs bg-[#FAF7F2] border border-[#EFE9DE] rounded-xl uppercase font-mono"
                />
                <button
                  type="button"
                  onClick={handleApplyVoucher}
                  className="cursor-pointer bg-[#FFF1F0] text-[#D9383A] hover:bg-red-100 border border-[#FECDD3] px-2.5 py-1 rounded-xl font-bold transition text-xs"
                >
                  <Ticket className="w-3 h-3 inline mr-1" />
                  Áp dụng
                </button>
              </div>

              {appliedPosVoucher && (
                <div className="flex justify-between items-center text-green-700 font-bold bg-[#ECFDF5] p-1.5 rounded-xl border border-[#A7F3D0] text-[11px]">
                  <span>Voucher: {appliedPosVoucher.code}</span>
                  <div className="flex items-center gap-1">
                    <span>-{formatCurrency(voucherDiscount)}</span>
                    <button
                      type="button"
                      onClick={() => setAppliedPosVoucher(null)}
                      className="cursor-pointer text-[#A39B91] hover:text-[#D9383A] ml-1"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              )}

              {linkedMember && (
                <div className="bg-[#FEF6E9]/80 p-1.5 px-2 rounded-xl border border-[#FADCA8] flex items-center justify-between">
                  <div className="text-[11px] font-bold text-[#7A3E00]">
                    Trừ điểm:
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setPosPointsToUse(Math.min(linkedMember.points, 5000))}
                      className="cursor-pointer px-1.5 py-0.5 bg-white border border-[#FADCA8] rounded-md text-[10px] font-bold text-[#7A3E00]"
                    >
                      5k
                    </button>
                    <button
                      type="button"
                      onClick={() => setPosPointsToUse(Math.min(linkedMember.points, 10000))}
                      className="cursor-pointer px-1.5 py-0.5 bg-white border border-[#FADCA8] rounded-md text-[10px] font-bold text-[#7A3E00]"
                    >
                      10k
                    </button>
                    <button
                      type="button"
                      onClick={() => setPosPointsToUse(linkedMember.points)}
                      className="cursor-pointer px-2 py-0.5 bg-[#EAA023] rounded-md text-[10px] font-black text-white shadow-2xs"
                    >
                      Max
                    </button>
                    {posPointsToUse > 0 && (
                      <span className="text-[11px] font-black text-[#D9383A] ml-1">
                        -{formatCurrency(pointsDiscount)}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Ticket Footer Totals & Payment CTA */}
            <div className="border-t border-[#F5F1E9] pt-2 space-y-1.5 shrink-0">
              <div className="space-y-0.5 text-xs text-[#736B63]">
                <div className="flex justify-between text-[11px]">
                  <span>{t('seller.subtotal')}</span>
                  <span className="font-bold text-[#1F1D1A]">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span>{t('seller.tax')}</span>
                  <span className="font-bold text-[#1F1D1A]">{formatCurrency(tax)}</span>
                </div>
                {voucherDiscount > 0 && (
                  <div className="flex justify-between text-green-700 font-bold text-[11px]">
                    <span>{t('seller.discount')}</span>
                    <span>-{formatCurrency(voucherDiscount)}</span>
                  </div>
                )}
                {pointsDiscount > 0 && (
                  <div className="flex justify-between text-[#B8700B] font-bold text-[11px]">
                    <span>{t('seller.pointsDeduction')} ({posPointsToUse.toLocaleString()} pts)</span>
                    <span>-{formatCurrency(pointsDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-black text-[#1F1D1A] pt-1 border-t border-[#EFE9DE]">
                  <span>{t('seller.totalDue')}</span>
                  <span className="text-[#D9383A] text-base font-black">{formatCurrency(totalDue)}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-3 gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleClearOrder}
                  disabled={ticketItems.length === 0}
                  className="cursor-pointer py-2.5 rounded-xl border border-[#EFE9DE] text-[#736B63] hover:bg-[#FAF7F2] text-xs font-bold transition disabled:opacity-50"
                >
                  {t('seller.clearOrder')}
                </button>

                <button
                  type="button"
                  onClick={() => setIsPaymentOpen(true)}
                  disabled={ticketItems.length === 0}
                  className="cursor-pointer col-span-2 py-2.5 bg-[#D9383A] hover:bg-[#C52B2D] text-white font-black rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_4px_16px_rgba(217,56,58,0.25)] active:scale-98 transition duration-200 disabled:opacity-50"
                >
                  <CreditCard className="w-4 h-4 text-amber-200" />
                  {t('seller.quickPay')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      ) : (
        /* Online Orders Receiving Board - Stays in 1 screen, internal scroll */
        <div className="flex-1 min-h-0 flex flex-col space-y-2 overflow-hidden animate-in fade-in duration-200">
          {/* Online Orders Filter & Search Bar */}
          <div className="bg-white rounded-2xl p-2.5 shadow-sm border border-[#EFE9DE] flex flex-col sm:flex-row items-center justify-between gap-2 shrink-0">
            <div className="relative flex-1 w-full sm:w-auto">
              <Search className="w-4 h-4 text-[#A39B91] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={onlineSearch}
                onChange={(e) => setOnlineSearch(e.target.value)}
                placeholder="Tìm theo Mã đơn hàng (JB-...), SĐT, tên khách..."
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#FAF7F2] border border-[#EFE9DE] rounded-xl focus:border-[#D9383A] focus:outline-none"
              />
            </div>

            <div className="relative flex items-center group w-full sm:w-auto">
              {canScrollOnlineTabsLeft && (
                <button
                  type="button"
                  onClick={scrollOnlineTabsLeft}
                  className="cursor-pointer absolute -left-1.5 z-10 w-6 h-6 rounded-full bg-white/95 shadow-md border border-[#EFE9DE] flex items-center justify-center text-[#736B63] hover:text-[#D9383A] transition active:scale-90"
                  title="Cuộn sang trái"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
              )}

              <div
                {...onlineTabsDragProps}
                className={`flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar scrollbar-none select-none touch-pan-x w-full ${
                  isDraggingOnlineTabs ? 'cursor-grabbing' : 'cursor-grab'
                }`}
              >
                {[
                  { id: 'all', label: 'Tất cả' },
                  { id: 'PENDING', label: `Chờ nhận ${pendingOnlineCount > 0 ? `(${pendingOnlineCount})` : ''}` },
                  { id: 'PREPARING', label: 'Bếp đang làm' },
                  { id: 'READY', label: 'Sẵn sàng giao' },
                  { id: 'DELIVERING', label: 'Đang giao' },
                  { id: 'COMPLETED', label: 'Hoàn thành' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setOnlineStatusFilter(tab.id)}
                    className={`shrink-0 cursor-pointer px-3.5 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 select-none ${
                      onlineStatusFilter === tab.id
                        ? 'bg-[#D9383A] text-white shadow-xs'
                        : 'bg-[#FAF7F2] text-[#736B63] hover:text-[#1F1D1A] hover:bg-[#F2ECE1]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {canScrollOnlineTabsRight && (
                <button
                  type="button"
                  onClick={scrollOnlineTabsRight}
                  className="cursor-pointer absolute -right-1.5 z-10 w-6 h-6 rounded-full bg-white/95 shadow-md border border-[#EFE9DE] flex items-center justify-center text-[#736B63] hover:text-[#D9383A] transition active:scale-90"
                  title="Cuộn sang phải"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Online Orders Grid - Scrolls internally */}
          {filteredOnlineOrders.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center bg-white rounded-2xl p-8 text-center border border-[#EFE9DE] space-y-2">
              <div className="w-12 h-12 mx-auto rounded-xl bg-[#FAF7F2] flex items-center justify-center text-[#A39B91]">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-sm text-[#1F1D1A]">
                Không có đơn hàng online nào
              </h3>
              <p className="text-xs text-[#736B63] max-w-sm">
                {onlineSearch || onlineStatusFilter !== 'all'
                  ? 'Không tìm thấy đơn phù hợp với bộ lọc hiện tại.'
                  : 'Hiện tại chưa có đơn đặt online mới nào từ khách hàng.'}
              </p>
            </div>
          ) : (
            <div className="flex-1 min-h-0 overflow-y-auto pr-1">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredOnlineOrders.map((order) => {
                const badge = getOrderStatusBadge(order.status);
                return (
                  <div
                    key={order.id}
                    className="bg-white rounded-[1.75rem] border border-[#EFE9DE] shadow-[0_2px_12px_rgba(0,0,0,0.02)] hover:shadow-md transition flex flex-col justify-between overflow-hidden"
                  >
                    {/* Order Card Header: Prominent Mã Đơn Hàng */}
                    <div className="p-4 bg-[#FAF7F2] border-b border-[#EFE9DE] flex items-center justify-between gap-2">
                      <div>
                        <div className="text-[10px] font-bold text-[#736B63] uppercase tracking-wider">
                          MÃ ĐƠN HÀNG
                        </div>
                        <div className="font-mono font-black text-base text-[#D9383A] tracking-tight">
                          {order.orderNumber}
                        </div>
                      </div>
                      <div className="text-right space-y-1">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black border ${badge.classes}`}>
                          {badge.label}
                        </span>
                        <div className="text-[10px] font-semibold text-[#736B63]">
                          {order.orderType === 'DELIVERY' ? '🛵 Giao tận nơi' : '🥡 Mang về'}
                        </div>
                      </div>
                    </div>

                    {/* Order Customer & Delivery Details */}
                    <div className="p-4 space-y-3 flex-1">
                      <div className="space-y-1 text-xs border-b border-[#F5F1E9] pb-3">
                        <div className="flex justify-between">
                          <span className="text-[#736B63]">Khách hàng:</span>
                          <span className="font-bold text-[#1F1D1A]">{order.customerName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#736B63]">Số điện thoại:</span>
                          <span className="font-mono font-bold text-[#1F1D1A]">{order.customerPhone || 'Chưa cung cấp'}</span>
                        </div>
                        {order.deliveryAddress && (
                          <div className="pt-1">
                            <span className="text-[#736B63] block text-[11px]">Địa chỉ giao:</span>
                            <span className="text-xs font-medium text-stone-800 line-clamp-2">
                              {order.deliveryAddress}
                            </span>
                          </div>
                        )}
                        {order.customerNote && (
                          <div className="text-[11px] text-amber-800 italic bg-amber-50 p-1.5 rounded-lg border border-amber-200 mt-1">
                            Ghi chú: {order.customerNote}
                          </div>
                        )}
                      </div>

                      {/* Itemized list without product IDs */}
                      <div className="space-y-1.5 text-xs">
                        <div className="text-[11px] font-bold text-[#736B63] uppercase tracking-wider">
                          Món ăn ({order.items?.length || 0})
                        </div>
                        <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                          {order.items?.map((it, idx) => (
                            <div key={idx} className="flex justify-between items-start gap-2 py-0.5">
                              <div className="flex-1">
                                <span className="font-mono font-black text-[#D9383A] mr-1.5">
                                  {it.quantity}x
                                </span>
                                <span className="font-bold text-[#1F1D1A]">
                                  {getLocalizedText(it.productName)}
                                </span>
                                {it.customizationNote && (
                                  <div className="text-[10px] text-stone-500 italic pl-5">
                                    ↳ {it.customizationNote}
                                  </div>
                                )}
                              </div>
                              <span className="font-bold text-[#1F1D1A] whitespace-nowrap">
                                {formatCurrency(it.totalPrice)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Order Footer with Totals and Action Buttons */}
                    <div className="p-4 bg-[#FAF7F2] border-t border-[#EFE9DE] space-y-3">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-[#736B63] font-medium">Tổng tiền:</span>
                        <span className="font-black text-sm text-[#D9383A]">
                          {formatCurrency(order.totalAmount)}
                        </span>
                      </div>

                      {/* Cashier Actions based on Status */}
                      <div className="flex items-center gap-2 pt-1">
                        {order.status === 'PENDING' && (
                          <button
                            type="button"
                            onClick={() => handleAcceptOnlineOrder(order)}
                            className="cursor-pointer flex-1 bg-[#D9383A] hover:bg-[#c42f31] text-white font-black py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 transition shadow-2xs"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Nhận đơn ({order.orderNumber})</span>
                          </button>
                        )}

                        {order.status === 'PREPARING' && (
                          <button
                            type="button"
                            onClick={() => handleAdvanceOnlineOrder(order, 'READY', 'Sẵn sàng giao')}
                            className="cursor-pointer flex-1 bg-blue-600 hover:bg-blue-700 text-white font-black py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 transition shadow-2xs"
                          >
                            <Package className="w-3.5 h-3.5" />
                            <span>Báo xong món (READY)</span>
                          </button>
                        )}

                        {order.status === 'READY' && (
                          <button
                            type="button"
                            onClick={() => handleAdvanceOnlineOrder(order, 'DELIVERING', 'Đang giao hàng')}
                            className="cursor-pointer flex-1 bg-purple-600 hover:bg-purple-700 text-white font-black py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 transition shadow-2xs"
                          >
                            <Truck className="w-3.5 h-3.5" />
                            <span>Giao cho Shipper</span>
                          </button>
                        )}

                        {order.status === 'DELIVERING' && (
                          <button
                            type="button"
                            onClick={() => handleAdvanceOnlineOrder(order, 'COMPLETED', 'Hoàn tất')}
                            className="cursor-pointer flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-black py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 transition shadow-2xs"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Xác nhận đã giao</span>
                          </button>
                        )}

                        {order.status === 'COMPLETED' && (
                          <span className="flex-1 text-center py-2 text-xs font-bold text-emerald-700 bg-emerald-50 rounded-xl border border-emerald-200">
                            ✓ Đã giao thành công
                          </span>
                        )}

                        {/* Print Thermal Receipt Button */}
                        <button
                          type="button"
                          onClick={() => setCompletedOrder(order)}
                          className="cursor-pointer bg-white hover:bg-[#FAF7F2] text-[#736B63] hover:text-[#1F1D1A] border border-[#EFE9DE] p-2 rounded-xl transition shadow-2xs"
                          title="In phiếu bếp / Hóa đơn"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Cashier Customizer Modal */}
      {customizingProduct && (
        <ItemDetailModal
          product={customizingProduct}
          onClose={() => setCustomizingProduct(null)}
        />
      )}

      {/* Payment Processing Modal */}
      {isPaymentOpen && (
        <PaymentModal
          orderType={orderType}
          customerName={customerName}
          linkedMember={linkedMember}
          ticketItems={ticketItems}
          subtotal={subtotal}
          tax={tax}
          voucherCode={appliedPosVoucher?.code}
          voucherDiscount={voucherDiscount}
          pointsUsed={posPointsToUse}
          pointsDiscount={pointsDiscount}
          totalDue={totalDue}
          onClose={() => setIsPaymentOpen(false)}
          onPaymentComplete={(newOrder) => {
            setIsPaymentOpen(false);
            setTicketItems([]);
            setCompletedOrder(newOrder);
          }}
        />
      )}

      {/* Sales Receipt Modal */}
      {completedOrder && (
        <ReceiptModal
          order={completedOrder}
          onClose={() => setCompletedOrder(null)}
        />
      )}
    </div>
  );
};
