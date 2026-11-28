import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  Search,
  Package,
  Calendar,
  MapPin,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
  ShoppingBag,
  CreditCard,
  Banknote,
  QrCode,
  Coins
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Order, OrderStatus } from '../../types';
import { Pagination } from '../common/Pagination';

export const OrderHistoryPage: React.FC = () => {
  const { t } = useTranslation();
  const {
    orders,
    currentUser,
    setCustomerView,
    setActiveOrder,
    reorder,
    formatCurrency,
    getLocalizedText,
    goToLogin
  } = useStore();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [guestPhoneFilter, setGuestPhoneFilter] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(5);

  // Determine which orders to show:
  // If currentUser is logged in, show orders belonging to them by userPublicId or userId.
  // If currentUser is not logged in, show all orders matching session or allow filtering by guest phone.
  const relevantOrders = (orders || []).filter((order) => {
    if (!order) return false;
    if (currentUser) {
      const isMine =
        order.userPublicId === currentUser.publicId ||
        order.userId === currentUser.id;
      return isMine;
    }
    // Guest view: if guest entered a phone number, filter by it; otherwise show all local recent orders
    if (guestPhoneFilter.trim()) {
      return (order.customerPhone || '').includes(guestPhoneFilter.trim());
    }
    return true;
  });

  // Filter by status and search query
  const filteredOrders = relevantOrders.filter((order) => {
    if (!order) return false;
    const matchStatus =
      statusFilter === 'all' || order.status === statusFilter;

    const query = searchQuery.trim().toLowerCase();
    const matchSearch =
      !query ||
      (order.orderNumber && order.orderNumber.toLowerCase().includes(query)) ||
      (order.publicId && order.publicId.toLowerCase().includes(query)) ||
      (order.customerPhone && order.customerPhone.includes(query)) ||
      (order.items &&
        order.items.some(
          (item) =>
            item &&
            item.productName &&
            getLocalizedText(item.productName).toLowerCase().includes(query)
        ));

    return matchStatus && matchSearch;
  });

  const getStatusBadge = (status?: OrderStatus) => {
    switch (status) {
      case 'PENDING':
        return {
          label: t('status.PENDING', 'Chờ tiếp nhận'),
          classes: 'bg-amber-50 text-amber-700 border-amber-200',
          icon: Clock
        };
      case 'PREPARING':
        return {
          label: t('status.PREPARING', 'Bếp đang làm món'),
          classes: 'bg-orange-50 text-orange-700 border-orange-200',
          icon: Package
        };
      case 'READY':
        return {
          label: t('status.READY', 'Sẵn sàng giao / lấy'),
          classes: 'bg-blue-50 text-blue-700 border-blue-200',
          icon: CheckCircle2
        };
      case 'DELIVERING':
        return {
          label: t('status.DELIVERING', 'Đang giao hàng'),
          classes: 'bg-purple-50 text-purple-700 border-purple-200',
          icon: Truck
        };
      case 'COMPLETED':
        return {
          label: t('status.COMPLETED', 'Đã giao thành công'),
          classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          icon: CheckCircle2
        };
      default:
        return {
          label: status || 'Chờ xử lý',
          classes: 'bg-stone-100 text-stone-700 border-stone-200',
          icon: Clock
        };
    }
  };

  const handleTrackOrder = (order: Order) => {
    setActiveOrder(order);
    setCustomerView('order_success');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200/90 pb-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setCustomerView('menu')}
            className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-bold text-stone-600 hover:text-stone-900 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t('productPage.backToMenu')}</span>
          </button>
          <span className="text-stone-300">|</span>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-black text-stone-900 tracking-tight">
              Lịch Sử Mua Hàng
            </h1>
            <span className="text-xs font-mono font-bold bg-stone-100 px-2.5 py-0.5 rounded-full border border-stone-200 text-stone-600">
              {relevantOrders.length} đơn
            </span>
          </div>
        </div>

        {!currentUser && (
          <button
            type="button"
            onClick={goToLogin}
            className="cursor-pointer self-start sm:self-auto text-xs font-bold bg-white hover:bg-stone-50 text-stone-800 border border-stone-300 px-3.5 py-2 rounded-xl transition shadow-2xs flex items-center gap-2"
          >
            <span>Đăng nhập để đồng bộ đơn hàng</span>
          </button>
        )}
      </div>

      {/* Guest Mode Phone Number Lookup Helper */}
      {!currentUser && (
        <div className="p-4 bg-amber-50/80 rounded-2xl border border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="space-y-0.5">
            <div className="font-extrabold text-amber-950">
              Tra cứu đơn hàng của khách vãng lai
            </div>
            <div className="text-amber-900/80 text-[11px]">
              Nhập số điện thoại bạn đã dùng khi đặt hàng để lọc ra tất cả đơn của bạn.
            </div>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={guestPhoneFilter}
              onChange={(e) => {
                setGuestPhoneFilter(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="VD: 0912 345 678..."
              className="px-3 py-1.5 bg-white border border-amber-300 rounded-xl text-xs font-mono focus:outline-none focus:border-[#D9383A]"
            />
            {guestPhoneFilter && (
              <button
                type="button"
                onClick={() => {
                  setGuestPhoneFilter('');
                  setCurrentPage(1);
                }}
                className="cursor-pointer text-xs font-bold text-amber-800 hover:underline px-2"
              >
                Xóa lọc
              </button>
            )}
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200/80 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Tìm theo Mã đơn (JB-...), Public ID (ord_pub_...), hoặc tên món..."
              className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:border-[#D9383A] focus:outline-none"
            />
          </div>

          {/* Status Filter Chips */}
          <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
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
                  setStatusFilter(tab.id);
                  setCurrentPage(1);
                }}
                className={`cursor-pointer px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  statusFilter === tab.id
                    ? 'bg-[#D9383A] text-white shadow-2xs'
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-600'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center border border-stone-200/80 space-y-4 animate-in fade-in">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-stone-100 flex items-center justify-center text-stone-400">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="font-black text-stone-800 text-base">
              Không tìm thấy đơn hàng nào
            </h3>
            <p className="text-xs text-stone-500 max-w-sm mx-auto">
              {searchQuery || statusFilter !== 'all'
                ? 'Thử thay đổi bộ lọc trạng thái hoặc từ khóa tìm kiếm.'
                : 'Bạn chưa có đơn hàng nào tại ChickenFun. Hãy chọn món và thưởng thức ngay!'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCustomerView('menu')}
            className="cursor-pointer inline-flex items-center gap-2 bg-[#D9383A] text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-xs hover:bg-[#c42f31] transition"
          >
            <span>Xem thực đơn & Đặt gà ngay</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {(() => {
            const totalOrders = filteredOrders.length;
            const totalPages = Math.ceil(totalOrders / pageSize) || 1;
            const safePage = Math.min(Math.max(1, currentPage), totalPages);
            const paginatedOrders = filteredOrders.slice((safePage - 1) * pageSize, safePage * pageSize);

            return (
              <>
                <div className="space-y-4">
                  {paginatedOrders.map((order) => {
                    const badge = getStatusBadge(order.status);
            const StatusIcon = badge.icon;

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-stone-200/90 shadow-2xs hover:shadow-xs transition overflow-hidden"
              >
                {/* Order Card Header */}
                <div className="p-4 sm:p-5 bg-stone-50/70 border-b border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-black text-sm text-stone-900 tracking-tight">
                        {order.orderNumber || 'JB-ORDER'}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-stone-200/80 text-stone-700">
                        {order.orderType === 'DELIVERY' ? 'Giao hàng tận nơi' : 'Lấy tại quầy'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-stone-500">
                      <Calendar className="w-3.5 h-3.5 text-stone-400" />
                      <span>{order.createdAt ? new Date(order.createdAt).toLocaleString() : 'Vừa tạo'}</span>
                      {order.customerName && (
                        <span>• Người nhận: <strong className="text-stone-700">{order.customerName}</strong> ({order.customerPhone})</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1 rounded-full border ${badge.classes}`}
                    >
                      <StatusIcon className="w-3.5 h-3.5" />
                      <span>{badge.label}</span>
                    </span>
                  </div>
                </div>

                {/* Order Items Breakdown */}
                <div className="p-4 sm:p-5 space-y-4">
                  <div className="divide-y divide-stone-100">
                    {(order.items || []).map((item, itemIdx) => (
                      <div
                        key={item.id || itemIdx}
                        className="py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3 text-xs"
                      >
                        <div className="space-y-0.5">
                          <div className="font-extrabold text-stone-800">
                            <span className="text-[#D9383A] font-black mr-2 font-mono">
                              {item.quantity || 1}x
                            </span>
                            {getLocalizedText(item.productName)}
                          </div>
                          {item.customizationNote && (
                            <div className="text-[11px] text-stone-500 italic">
                              {item.customizationNote}
                            </div>
                          )}
                        </div>

                        <div className="font-mono font-bold text-stone-900 whitespace-nowrap">
                          {formatCurrency(item.totalPrice || 0)}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Delivery Location */}
                  {order.deliveryAddress && (
                    <div className="pt-3 border-t border-stone-100 flex items-start gap-2 text-xs text-stone-600">
                      <MapPin className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                      <span>{order.deliveryAddress}</span>
                    </div>
                  )}

                  {/* Price & Payment Footer Row */}
                  <div className="pt-3 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-stone-500">
                      <div className="flex items-center gap-1">
                        {order.paymentMethod === 'CASH' && <Banknote className="w-3.5 h-3.5 text-stone-500" />}
                        {order.paymentMethod === 'QR_TRANSFER' && <QrCode className="w-3.5 h-3.5 text-stone-500" />}
                        {order.paymentMethod === 'CARD' && <CreditCard className="w-3.5 h-3.5 text-stone-500" />}
                        <span className="font-bold text-stone-700">
                          {t(`paymentMethod.${order.paymentMethod || 'CASH'}`)}
                        </span>
                      </div>

                      {order.voucherCode && (
                        <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded text-[10px] font-bold">
                          Voucher: -{formatCurrency(order.voucherDiscount || 0)}
                        </span>
                      )}

                      {(order.pointsDiscount || 0) > 0 && (
                        <span className="bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded text-[10px] font-bold">
                          Điểm: -{formatCurrency(order.pointsDiscount || 0)}
                        </span>
                      )}

                      {(order.pointsEarned || 0) > 0 && (
                        <span className="text-[10px] font-bold text-[#D9383A] bg-red-50 border border-red-200 px-2 py-0.5 rounded flex items-center gap-1">
                          <Coins className="w-3 h-3 text-[#D9383A]" />
                          +{order.pointsEarned} pts
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      <div className="text-right">
                        <span className="text-[10px] text-stone-400 block font-semibold">Tổng thanh toán:</span>
                        <span className="text-base font-black text-[#D9383A] font-mono">
                          {formatCurrency(order.totalAmount)}
                        </span>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleTrackOrder(order)}
                          className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-bold bg-stone-100 hover:bg-stone-200 text-stone-700 px-3 py-2 rounded-xl transition shadow-2xs"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Theo dõi đơn</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => reorder(order)}
                          className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-black bg-[#D9383A] hover:bg-[#c42f31] text-white px-3.5 py-2 rounded-xl transition shadow-xs active:scale-95"
                          title="Thêm lại tất cả các món trong đơn này vào giỏ hàng"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Đặt lại đơn</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Pagination Controls */}
        <Pagination
          currentPage={safePage}
          totalPages={totalPages}
          totalItems={totalOrders}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={(newSize) => {
            setPageSize(newSize);
            setCurrentPage(1);
          }}
          pageSizeOptions={[5, 10, 15]}
          itemLabel={t('pagination.orders')}
        />
      </>
    );
  })()}
</div>
      )}
    </div>
  );
};
