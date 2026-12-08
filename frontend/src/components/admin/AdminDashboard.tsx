import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Utensils,
  Layers,
  Settings,
  Database,
  Edit,
  Power,
  Server,
  RefreshCw,
  Ticket,
  Award,
  ShieldCheck,
  UploadCloud,
  Image,
  Loader2,
  Users
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Order, OrderStatus, Product } from '../../types';
import { ConfirmModal } from '../common/ConfirmModal';
import { MockStorage } from '../../mock/mockStorage';
import { CurrencyInput } from '../common/CurrencyInput';
import { Pagination } from '../common/Pagination';
import { AdminStaffTab } from './AdminStaffTab';

export const AdminDashboard: React.FC = () => {
  const { t } = useTranslation();
  const {
    orders,
    products,
    categories,
    vouchers,
    updateOrderStatus,
    updateProduct,
    toggleProductStock,
    uploadImage,
    isMock,
    toggleMock,
    getLocalizedText,
    formatCurrency
  } = useStore();

  const [activeTab, setActiveTab] = useState<'orders' | 'products' | 'categories' | 'vouchers' | 'staff' | 'settings'>('orders');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Pagination states for Admin tabs
  const [ordersPage, setOrdersPage] = useState<number>(1);
  const [ordersPageSize, setOrdersPageSize] = useState<number>(10);
  const [productsPage, setProductsPage] = useState<number>(1);
  const [productsPageSize, setProductsPageSize] = useState<number>(8);
  const [vouchersPage, setVouchersPage] = useState<number>(1);
  const [vouchersPageSize, setVouchersPageSize] = useState<number>(6);
  const [categoriesPage, setCategoriesPage] = useState<number>(1);
  const [categoriesPageSize, setCategoriesPageSize] = useState<number>(6);

  // Stats calculation
  const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalOrders = orders.length;
  const avgOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;
  const activeProductsCount = products.filter((p) => p.inStock).length;
  const totalPointsEarnedInSystem = orders.reduce((sum, o) => sum + (o.pointsEarned || 0), 0);

  // Filter orders
  const filteredOrders = orders.filter((o) => {
    if (statusFilter === 'all') return true;
    return o.status === statusFilter;
  });

  const nextStatusMap: Record<OrderStatus, OrderStatus | null> = {
    PENDING: 'PREPARING',
    PREPARING: 'READY',
    READY: 'DELIVERING',
    DELIVERING: 'COMPLETED',
    COMPLETED: null,
    CANCELLED: null
  };

  const [statusConfirm, setStatusConfirm] = useState<{ order: Order; nextStatus: OrderStatus } | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState<boolean>(false);

  const handlePromptAdvanceStatus = (order: Order) => {
    const next = nextStatusMap[order.status];
    if (next) {
      setStatusConfirm({ order, nextStatus: next });
    }
  };

  const handleConfirmAdvanceStatus = async () => {
    if (statusConfirm) {
      await updateOrderStatus(statusConfirm.order.id, statusConfirm.nextStatus);
      setStatusConfirm(null);
    }
  };

  const handleSaveProductEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    await updateProduct(editingProduct);
    setEditingProduct(null);
  };

  const handleResetMockData = () => {
    MockStorage.resetDefaults();
    window.location.reload();
  };

  return (
    <div className="py-7 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      {/* Admin Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#1F1D1A] tracking-tight">
            {t('admin.dashboardTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-[#736B63] mt-1">
            Bảng quản lý ẩm thực gà rán, điều phối đơn hàng, mã Voucher & chương trình tích điểm thưởng
          </p>
        </div>

        {/* Mock toggle pill */}
        <div className="flex items-center gap-2 bg-white px-3.5 py-1.5 rounded-2xl border border-[#EFE9DE] shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
          <Database className="w-4 h-4 text-[#D9383A]" />
          <span className="text-xs font-bold text-[#1F1D1A]">
            {isMock ? t('admin.mockOn') : t('admin.mockOff')}
          </span>
          <button
            onClick={() => toggleMock()}
            className="cursor-pointer ml-1 p-1 text-xs bg-[#FAF7F2] hover:bg-[#F5F1E9] rounded-xl text-[#736B63] transition"
          >
            <Power className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* KPI Metric Cards with Soft Gentle Colors */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-[1.75rem] p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-[#EFE9DE] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-[#A39B91] uppercase tracking-wider">
              {t('admin.totalRevenue')}
            </span>
            <h3 className="text-2xl font-black text-[#D9383A] mt-1 tracking-tight">
              {formatCurrency(totalRevenue)}
            </h3>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#FFF1F0] text-[#D9383A] flex items-center justify-center">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-[1.75rem] p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-[#EFE9DE] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-[#A39B91] uppercase tracking-wider">
              {t('admin.totalOrders')}
            </span>
            <h3 className="text-2xl font-black text-[#1F1D1A] mt-1 tracking-tight">{totalOrders}</h3>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#FEF6E9] text-[#EAA023] flex items-center justify-center">
            <ShoppingBag className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-[1.75rem] p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-[#EFE9DE] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-[#A39B91] uppercase tracking-wider">
              {t('admin.avgOrderValue')}
            </span>
            <h3 className="text-2xl font-black text-[#2563EB] mt-1 tracking-tight">
              {formatCurrency(avgOrderValue)}
            </h3>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-[1.75rem] p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-[#EFE9DE] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-[#A39B91] uppercase tracking-wider">
              Điểm Đã Tặng Khách
            </span>
            <h3 className="text-2xl font-black text-[#B8700B] mt-1 tracking-tight">
              {totalPointsEarnedInSystem.toLocaleString()} pts
            </h3>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Award className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="bg-white rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.02)] border border-[#EFE9DE] p-1.5 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
        {[
          { id: 'orders', label: t('admin.tabOrders'), icon: ShoppingBag },
          { id: 'products', label: t('admin.tabProducts'), icon: Utensils },
          { id: 'categories', label: t('admin.tabCategories'), icon: Layers },
          { id: 'vouchers', label: t('admin.tabVouchers'), icon: Ticket },
          { id: 'staff', label: t('admin.tabStaff'), icon: Users },
          { id: 'settings', label: t('admin.tabSettings'), icon: Settings }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`cursor-pointer flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 whitespace-nowrap ${isActive
                  ? 'bg-[#1F1D1A] text-white shadow-sm'
                  : 'text-[#736B63] hover:text-[#1F1D1A] hover:bg-[#FAF7F2]'
                }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: ORDER MANAGEMENT */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-[2rem] shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-[#EFE9DE] overflow-hidden space-y-4 p-5">
          {/* Status Filters */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {[
              'all',
              'PENDING',
              'PREPARING',
              'READY',
              'DELIVERING',
              'COMPLETED',
              'CANCELLED'
            ].map((st) => (
              <button
                key={st}
                onClick={() => {
                  setStatusFilter(st);
                  setOrdersPage(1);
                }}
                className={`cursor-pointer px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition duration-200 ${statusFilter === st
                    ? 'bg-[#D9383A] text-white shadow-xs'
                    : 'bg-[#FAF7F2] text-[#736B63] hover:text-[#1F1D1A]'
                  }`}
              >
                {st === 'all' ? t('admin.filterAll') : t(`status.${st}`)}
              </button>
            ))}
          </div>

          {/* Orders Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF7F2] text-[#736B63] uppercase font-bold tracking-wider border-b border-[#EFE9DE]">
                <tr>
                  <th className="p-3.5">{t('admin.thOrderNo')}</th>
                  <th className="p-3.5">{t('admin.thType')}</th>
                  <th className="p-3.5">{t('admin.thCustomer')}</th>
                  <th className="p-3.5">{t('admin.thItems')}</th>
                  <th className="p-3.5">{t('admin.thDiscount')}</th>
                  <th className="p-3.5">{t('admin.thTotal')}</th>
                  <th className="p-3.5">{t('admin.thStatus')}</th>
                  <th className="p-3.5">{t('admin.thPayment')}</th>
                  <th className="p-3.5 text-right">{t('admin.thAction')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F1E9] text-[#1F1D1A]">
                {(() => {
                  const totalOrdersCount = filteredOrders.length;
                  const totalOrderPages = Math.ceil(totalOrdersCount / ordersPageSize) || 1;
                  const safeOrdersPage = Math.min(Math.max(1, ordersPage), totalOrderPages);
                  const paginatedOrders = filteredOrders.slice((safeOrdersPage - 1) * ordersPageSize, safeOrdersPage * ordersPageSize);

                  return paginatedOrders.map((order) => {
                    let statusBadge = 'bg-amber-50 text-amber-700 border-amber-200';
                    if (order.status === 'PREPARING')
                      statusBadge = 'bg-orange-50 text-orange-700 border-orange-200';
                    if (order.status === 'READY')
                      statusBadge = 'bg-blue-50 text-blue-700 border-blue-200';
                    if (order.status === 'DELIVERING')
                      statusBadge = 'bg-purple-50 text-purple-700 border-purple-200';
                    if (order.status === 'COMPLETED')
                      statusBadge = 'bg-green-50 text-green-700 border-green-200';
                    if (order.status === 'CANCELLED')
                      statusBadge = 'bg-red-50 text-red-700 border-red-200';

                    const canAdvance = nextStatusMap[order.status] !== null;

                    return (
                      <tr key={order.id} className="hover:bg-[#FAF7F2]/60 transition">
                        <td className="p-3.5">
                          <div className="font-mono font-bold text-[#D9383A]">
                            {order.orderNumber}
                          </div>
                          <div className="text-[10px] text-[#A39B91] font-mono">
                            {order.publicId}
                          </div>
                        </td>
                        <td className="p-3.5 font-semibold text-[#736B63]">
                          {t(`orderType.${order.orderType}`)}
                        </td>
                        <td className="p-3.5">
                          <div className="font-bold text-[#1F1D1A]">{order.customerName}</div>
                          {order.customerPhone && (
                            <div className="text-[11px] text-[#736B63]">{order.customerPhone}</div>
                          )}
                        </td>
                        <td className="p-3.5 max-w-xs">
                          <div className="space-y-0.5">
                            {order.items.map((i) => (
                              <div key={i.id} className="text-[11px] text-[#736B63]">
                                {i.quantity}x {getLocalizedText(i.productName)}
                              </div>
                            ))}
                          </div>
                        </td>
                        <td className="p-3.5">
                          {order.voucherCode && (
                            <div className="text-[11px] text-green-700 font-bold flex items-center gap-1">
                              <span className="text-[9px] uppercase tracking-wider bg-green-50 border border-green-200 px-1 py-0.5 rounded font-mono">
                                VOUCHER
                              </span>
                              <span>-{formatCurrency(order.voucherDiscount || 0)}</span>
                            </div>
                          )}
                          {(order.pointsDiscount || 0) > 0 && (
                            <div className="text-[11px] text-[#B8700B] font-bold flex items-center gap-1 mt-0.5">
                              <span className="text-[9px] uppercase tracking-wider bg-amber-50 border border-amber-200 px-1 py-0.5 rounded font-mono">
                                ĐIỂM
                              </span>
                              <span>-{formatCurrency(order.pointsDiscount || 0)}</span>
                            </div>
                          )}
                          {!order.voucherCode && !order.pointsDiscount && (
                            <span className="text-[#C4B9AA]">-</span>
                          )}
                        </td>
                        <td className="p-3.5 font-black text-[#D9383A]">
                          {formatCurrency(order.totalAmount)}
                        </td>
                        <td className="p-3.5">
                          <span
                            className={`inline-block px-3 py-1 rounded-full text-[10px] font-black border ${statusBadge}`}
                          >
                            {t(`status.${order.status}`)}
                          </span>
                        </td>
                        <td className="p-3.5">
                          <div className="font-semibold text-xs">{t(`paymentMethod.${order.paymentMethod}`)}</div>
                          <div className="text-[10px] text-green-600 font-bold">
                            {t(`paymentStatus.${order.paymentStatus}`)}
                          </div>
                        </td>
                        <td className="p-3.5 text-right">
                          {canAdvance && (
                            <button
                              onClick={() => handlePromptAdvanceStatus(order)}
                              className="cursor-pointer px-3 py-1.5 bg-[#FAF7F2] hover:bg-[#D9383A] text-[#1F1D1A] hover:text-white border border-[#EFE9DE] font-bold rounded-xl text-[11px] transition shadow-2xs"
                            >
                              {t('admin.advanceStatus')} →
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  });
                })()}
              </tbody>
            </table>
          </div>

          {/* Orders Pagination */}
          <Pagination
            currentPage={Math.min(Math.max(1, ordersPage), Math.ceil(filteredOrders.length / ordersPageSize) || 1)}
            totalPages={Math.ceil(filteredOrders.length / ordersPageSize) || 1}
            totalItems={filteredOrders.length}
            pageSize={ordersPageSize}
            onPageChange={setOrdersPage}
            onPageSizeChange={(newSize) => {
              setOrdersPageSize(newSize);
              setOrdersPage(1);
            }}
            pageSizeOptions={[5, 10, 20]}
            itemLabel={t('pagination.orders')}
          />
        </div>
      )}

      {/* TAB 2: PRODUCT MANAGEMENT */}
      {activeTab === 'products' && (
        <div className="bg-white rounded-[2rem] shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-[#EFE9DE] overflow-hidden p-5 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-base font-black text-[#1F1D1A]">
              {t('admin.tabProducts')} ({products.length})
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF7F2] text-[#736B63] uppercase font-bold border-b border-[#EFE9DE]">
                <tr>
                  <th className="p-3.5">{t('admin.thImage')}</th>
                  <th className="p-3.5">{t('admin.thCode')}</th>
                  <th className="p-3.5">{t('admin.thPublicId')}</th>
                  <th className="p-3.5">{t('admin.thName')}</th>
                  <th className="p-3.5">{t('admin.thPrice')}</th>
                  <th className="p-3.5">{t('admin.thStock')}</th>
                  <th className="p-3.5 text-right">{t('admin.thEdit')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F1E9] text-[#1F1D1A]">
                {(() => {
                  const totalProductsCount = products.length;
                  const totalProductPages = Math.ceil(totalProductsCount / productsPageSize) || 1;
                  const safeProductsPage = Math.min(Math.max(1, productsPage), totalProductPages);
                  const paginatedProducts = products.slice((safeProductsPage - 1) * productsPageSize, safeProductsPage * productsPageSize);

                  return paginatedProducts.map((prod) => (
                    <tr key={prod.id} className="hover:bg-[#FAF7F2]/60">
                      <td className="p-3.5">
                        <img
                          src={prod.imageUrl}
                          alt={getLocalizedText(prod.name)}
                          className="w-12 h-12 object-cover rounded-2xl"
                        />
                      </td>
                      <td className="p-3.5 font-mono font-bold text-[#736B63]">{prod.code}</td>
                      <td className="p-3.5 font-mono text-[11px] text-[#A39B91]">{prod.publicId}</td>
                      <td className="p-3.5">
                        <div className="font-bold text-[#1F1D1A]">{getLocalizedText(prod.name)}</div>
                        <div className="text-[10px] text-[#736B63]">
                          {getLocalizedText(prod.description)}
                        </div>
                      </td>
                      <td className="p-3.5 font-black text-[#D9383A]">
                        {formatCurrency(prod.price)}
                      </td>
                      <td className="p-3.5">
                        <button
                          onClick={() => toggleProductStock(prod.id)}
                          className={`cursor-pointer px-3 py-1 rounded-full text-[10px] font-black border transition ${prod.inStock
                              ? 'bg-green-50 text-green-700 border-green-200'
                              : 'bg-red-50 text-red-700 border-red-200'
                            }`}
                        >
                          {prod.inStock ? t('admin.inStock') : t('admin.outOfStock')}
                        </button>
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => setEditingProduct({ ...prod })}
                          className="cursor-pointer p-2 bg-[#FAF7F2] hover:bg-[#F5F1E9] rounded-xl text-[#736B63] hover:text-[#1F1D1A] transition"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ));
                })()}
              </tbody>
            </table>
          </div>

          {/* Products Pagination */}
          <Pagination
            currentPage={Math.min(Math.max(1, productsPage), Math.ceil(products.length / productsPageSize) || 1)}
            totalPages={Math.ceil(products.length / productsPageSize) || 1}
            totalItems={products.length}
            pageSize={productsPageSize}
            onPageChange={setProductsPage}
            onPageSizeChange={(newSize) => {
              setProductsPageSize(newSize);
              setProductsPage(1);
            }}
            pageSizeOptions={[5, 8, 15]}
            itemLabel={t('pagination.products')}
          />
        </div>
      )}

      {/* TAB 3: CATEGORY MANAGEMENT */}
      {activeTab === 'categories' && (
        <div className="bg-white rounded-[2rem] shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-[#EFE9DE] overflow-hidden p-5 space-y-4">
          <h2 className="text-base font-black text-[#1F1D1A]">{t('admin.tabCategories')}</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF7F2] text-[#736B63] uppercase font-bold border-b border-[#EFE9DE]">
                <tr>
                  <th className="p-3.5">Icon</th>
                  <th className="p-3.5">Code</th>
                  <th className="p-3.5">Public ID</th>
                  <th className="p-3.5">Tiếng Việt (VI)</th>
                  <th className="p-3.5">English (EN)</th>
                  <th className="p-3.5">한국어 (KO)</th>
                  <th className="p-3.5">Thứ tự</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F1E9]">
                {(() => {
                  const totalCategoriesCount = categories.length;
                  const totalCategoryPages = Math.ceil(totalCategoriesCount / categoriesPageSize) || 1;
                  const safeCategoriesPage = Math.min(Math.max(1, categoriesPage), totalCategoryPages);
                  const paginatedCategories = categories.slice((safeCategoriesPage - 1) * categoriesPageSize, safeCategoriesPage * categoriesPageSize);

                  return paginatedCategories.map((c) => (
                    <tr key={c.id} className="hover:bg-[#FAF7F2]/60">
                      <td className="p-3.5 font-bold text-[#D9383A]">{c.icon}</td>
                      <td className="p-3.5 font-mono font-bold text-[#736B63]">{c.code}</td>
                      <td className="p-3.5 font-mono text-[11px] text-[#A39B91]">{c.publicId}</td>
                      <td className="p-3.5 font-semibold">{c.name.vi}</td>
                      <td className="p-3.5 font-semibold text-[#736B63]">{c.name.en}</td>
                      <td className="p-3.5 font-semibold text-[#736B63]">{c.name.ko}</td>
                      <td className="p-3.5 text-[#736B63]">{c.sortOrder}</td>
                    </tr>
                  ));
                })()}
              </tbody>
            </table>
          </div>

          {/* Categories Pagination */}
          <Pagination
            currentPage={Math.min(Math.max(1, categoriesPage), Math.ceil(categories.length / categoriesPageSize) || 1)}
            totalPages={Math.ceil(categories.length / categoriesPageSize) || 1}
            totalItems={categories.length}
            pageSize={categoriesPageSize}
            onPageChange={setCategoriesPage}
            onPageSizeChange={(newSize) => {
              setCategoriesPageSize(newSize);
              setCategoriesPage(1);
            }}
            pageSizeOptions={[6, 12]}
            itemLabel={t('pagination.categories')}
          />
        </div>
      )}

      {/* TAB 4: VOUCHERS & POINTS MANAGEMENT */}
      {activeTab === 'vouchers' && (
        <div className="bg-white rounded-[2rem] shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-[#EFE9DE] overflow-hidden p-5 space-y-4">
          <div>
            <h2 className="text-base font-black text-[#1F1D1A]">
              {t('admin.tabVouchers')} ({vouchers.length})
            </h2>
            <p className="text-xs text-[#736B63] mt-0.5">
              Quy đổi: 100 point = 100 VND, 1.000 point = 1.000 VND
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF7F2] text-[#736B63] uppercase font-bold border-b border-[#EFE9DE]">
                <tr>
                  <th className="p-3.5">Mã Voucher</th>
                  <th className="p-3.5">Public ID</th>
                  <th className="p-3.5">Tiêu Đề</th>
                  <th className="p-3.5">Mức Giảm</th>
                  <th className="p-3.5">Đơn Tối Thiểu</th>
                  <th className="p-3.5">Điểm Đổi</th>
                  <th className="p-3.5">Trạng Thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F1E9]">
                {(() => {
                  const totalVouchersCount = vouchers.length;
                  const totalVoucherPages = Math.ceil(totalVouchersCount / vouchersPageSize) || 1;
                  const safeVouchersPage = Math.min(Math.max(1, vouchersPage), totalVoucherPages);
                  const paginatedVouchers = vouchers.slice((safeVouchersPage - 1) * vouchersPageSize, safeVouchersPage * vouchersPageSize);

                  return paginatedVouchers.map((v) => (
                    <tr key={v.id} className="hover:bg-[#FAF7F2]/60">
                      <td className="p-3.5 font-mono font-black text-[#D9383A] bg-red-50/40">
                        {v.code}
                      </td>
                      <td className="p-3.5 font-mono text-[#A39B91]">{v.publicId}</td>
                      <td className="p-3.5">
                        <div className="font-bold text-[#1F1D1A]">{getLocalizedText(v.title)}</div>
                        <div className="text-[10px] text-[#736B63]">{getLocalizedText(v.description)}</div>
                      </td>
                      <td className="p-3.5 font-bold text-green-700">
                        {v.discountType === 'PERCENT'
                          ? `${v.discountValue}% (Tối đa ${formatCurrency(v.maxDiscount || 0)})`
                          : formatCurrency(v.discountValue)}
                      </td>
                      <td className="p-3.5 text-[#736B63]">{formatCurrency(v.minOrderAmount)}</td>
                      <td className="p-3.5">
                        {v.pointsCost === 0 ? (
                          <span className="text-green-700 font-bold bg-green-50 border border-green-200 px-2.5 py-0.5 rounded-full text-[10px]">
                            Miễn phí
                          </span>
                        ) : (
                          <span className="text-[#B8700B] font-black">
                            {v.pointsCost.toLocaleString()} pts
                          </span>
                        )}
                      </td>
                      <td className="p-3.5">
                        <span className="text-green-700 bg-green-50 border border-green-200 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                          Đang áp dụng
                        </span>
                      </td>
                    </tr>
                  ));
                })()}
              </tbody>
            </table>
          </div>

          {/* Vouchers Pagination */}
          <Pagination
            currentPage={Math.min(Math.max(1, vouchersPage), Math.ceil(vouchers.length / vouchersPageSize) || 1)}
            totalPages={Math.ceil(vouchers.length / vouchersPageSize) || 1}
            totalItems={vouchers.length}
            pageSize={vouchersPageSize}
            onPageChange={setVouchersPage}
            onPageSizeChange={(newSize) => {
              setVouchersPageSize(newSize);
              setVouchersPage(1);
            }}
            pageSizeOptions={[6, 12]}
            itemLabel={t('pagination.vouchers')}
          />
        </div>
      )}

      {/* TAB 5: SYSTEM SETTINGS & MOCK CONFIG */}
      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Mock & API Switch Card */}
          <div className="bg-white rounded-[2rem] p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-[#EFE9DE] space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-[#FFF1F0] text-[#D9383A]">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-[#1F1D1A] text-base">
                  {t('admin.mockSettingsTitle')}
                </h3>
                <p className="text-xs text-[#736B63]">{t('admin.mockDescription')}</p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#EFE9DE] space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-[#1F1D1A] block">
                    {t('admin.mockStatusLabel')}
                  </span>
                  <span className="text-[11px] text-[#736B63]">
                    {isMock ? t('admin.mockOn') : t('admin.mockOff')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleMock()}
                  className={`cursor-pointer px-4 py-2 rounded-xl text-xs font-black transition ${isMock
                      ? 'bg-[#EAA023] text-white hover:bg-[#D98E15] shadow-xs'
                      : 'bg-green-600 text-white hover:bg-green-700'
                    }`}
                >
                  {isMock ? 'ĐANG BẬT MOCK' : 'ĐANG DÙNG API'}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-[#1F1D1A]">
                {t('admin.apiGatewayUrl')}
              </label>
              <input
                type="text"
                readOnly
                value="http://localhost:8080/api/v1"
                className="w-full text-xs font-mono bg-[#FAF7F2] border border-[#EFE9DE] rounded-xl p-3 text-[#736B63]"
              />
            </div>

            <button
              onClick={() => setResetConfirmOpen(true)}
              className="cursor-pointer flex items-center justify-center gap-2 w-full py-3 bg-[#FAF7F2] hover:bg-[#F5F1E9] text-[#736B63] hover:text-[#1F1D1A] font-bold rounded-2xl text-xs transition border border-[#EFE9DE]"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Khôi phục dữ liệu Mock về ban đầu
            </button>
          </div>

          {/* Backend Architecture Card */}
          <div className="bg-white rounded-[2rem] p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-[#EFE9DE] space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-[#FEF6E9] text-[#B8700B]">
                <Server className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-[#1F1D1A] text-base">
                  Spring Boot Microservices & PostgreSQL
                </h3>
                <p className="text-xs text-[#736B63]">
                  Cấu trúc Public ID & Internal ID
                </p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#EFE9DE] flex items-center justify-between">
                <div>
                  <div className="font-bold text-[#1F1D1A]">Mô hình Định danh (Public ID)</div>
                  <div className="text-[11px] text-[#736B63]">
                    Bên ngoài: <code>usr_*</code>, <code>ord_*</code>, <code>prd_*</code>, <code>vch_*</code>
                  </div>
                </div>
                <span className="text-[10px] font-bold bg-green-50 text-green-700 border border-green-200 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  Bảo mật
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#EFE9DE] flex items-center justify-between">
                <div>
                  <div className="font-bold text-[#1F1D1A]">Mô hình Nội bộ (Internal ID)</div>
                  <div className="text-[11px] text-[#736B63]">Bên trong DB: <code>BIGSERIAL id PRIMARY KEY</code></div>
                </div>
                <span className="text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full">
                  Tối ưu Index
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#EFE9DE] flex items-center justify-between">
                <div>
                  <div className="font-bold text-[#1F1D1A]">Tỷ lệ quy đổi Điểm thưởng</div>
                  <div className="text-[11px] text-[#736B63]">100 point = 100 đ | 1.000 point = 1.000 đ</div>
                </div>
                <span className="text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-0.5 rounded-full">
                  1:1 Ratio
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: STAFF ACCOUNTS & ROLE MANAGEMENT */}
      {activeTab === 'staff' && <AdminStaffTab />}

      {/* Edit Product Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-md animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-[2.25rem] shadow-[0_25px_60px_rgba(0,0,0,0.2)] overflow-hidden border border-[#EFE9DE] flex flex-col">
            <div className="bg-[#FAF7F2] border-b border-[#EFE9DE] p-4 px-6 font-black text-sm text-[#1F1D1A]">
              {t('admin.editProductTitle')} - {editingProduct.code} ({editingProduct.publicId})
            </div>

            <form onSubmit={handleSaveProductEdit} className="p-6 space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-[#1F1D1A] block mb-1">
                  {t('admin.productNameVi')}
                </label>
                <input
                  type="text"
                  required
                  value={editingProduct.name.vi}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      name: { ...editingProduct.name, vi: e.target.value }
                    })
                  }
                  className="w-full p-2.5 bg-[#FAF7F2] border border-[#EFE9DE] rounded-xl focus:border-[#D9383A] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-[#1F1D1A] block mb-1">
                  {t('admin.productNameEn')}
                </label>
                <input
                  type="text"
                  required
                  value={editingProduct.name.en}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      name: { ...editingProduct.name, en: e.target.value }
                    })
                  }
                  className="w-full p-2.5 bg-[#FAF7F2] border border-[#EFE9DE] rounded-xl focus:border-[#D9383A] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-[#1F1D1A] block mb-1">
                  {t('admin.productNameKo')}
                </label>
                <input
                  type="text"
                  required
                  value={editingProduct.name.ko}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      name: { ...editingProduct.name, ko: e.target.value }
                    })
                  }
                  className="w-full p-2.5 bg-[#FAF7F2] border border-[#EFE9DE] rounded-xl focus:border-[#D9383A] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-[#1F1D1A] block mb-1">
                  {t('admin.productPrice')} (VNĐ)
                </label>
                <CurrencyInput
                  value={editingProduct.price}
                  onChange={(val) =>
                    setEditingProduct({
                      ...editingProduct,
                      price: val
                    })
                  }
                  required
                  placeholder="Nhập giá món ăn..."
                  unit="VNĐ"
                />
                <p className="text-[11px] text-[#736B63] mt-1">
                  Giá niêm yết: <span className="font-bold text-[#D9383A] font-mono">{formatCurrency(editingProduct.price)}</span>
                </p>
              </div>

              {/* Product Image & Cloudflare R2 Upload */}
              <div>
                <label className="font-bold text-[#1F1D1A] block mb-1">
                  Hình ảnh món ăn (Cloudflare R2)
                </label>
                <div className="flex gap-3 items-start p-3 bg-[#FAF7F2] border border-[#EFE9DE] rounded-2xl">
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-white border border-[#EFE9DE] shrink-0 flex items-center justify-center relative shadow-2xs">
                    {editingProduct.imageUrl ? (
                      <img
                        src={editingProduct.imageUrl}
                        alt="Preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=500';
                        }}
                      />
                    ) : (
                      <Image className="w-8 h-8 text-[#A39B91]" />
                    )}
                    {isUploading && (
                      <div className="absolute inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center text-white">
                        <Loader2 className="w-5 h-5 animate-spin" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={editingProduct.imageUrl}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            imageUrl: e.target.value
                          })
                        }
                        placeholder="https://... hoặc tải ảnh từ máy"
                        className="flex-1 p-2 bg-white text-xs border border-[#EFE9DE] rounded-xl focus:border-[#D9383A] focus:outline-none font-mono"
                      />
                      <label className={`cursor-pointer px-3 py-2 bg-[#FFF1F0] hover:bg-[#FFE4E3] border border-[#FCDAD7] text-[#D9383A] font-bold rounded-xl text-xs flex items-center gap-1.5 transition shrink-0 ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}>
                        {isUploading ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            Đang tải...
                          </>
                        ) : (
                          <>
                            <UploadCloud className="w-3.5 h-3.5" />
                            Tải ảnh lên
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          disabled={isUploading}
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            try {
                              setIsUploading(true);
                              const uploadedUrl = await uploadImage(file, 'products');
                              setEditingProduct({
                                ...editingProduct,
                                imageUrl: uploadedUrl
                              });
                            } catch (err) {
                              // error handled in notification
                            } finally {
                              setIsUploading(false);
                              e.target.value = '';
                            }
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>
                    <p className="text-[10px] text-[#736B63]">
                      Hỗ trợ JPG, PNG, WebP (Tối đa 10MB). Ảnh được tải lên Cloudflare R2 CDN với tốc độ cao và 0đ phí băng thông.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-[#EFE9DE]">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="cursor-pointer px-4 py-2.5 border border-[#EFE9DE] rounded-xl text-[#736B63] hover:bg-[#FAF7F2] font-bold"
                >
                  {t('admin.cancel')}
                </button>
                <button
                  type="submit"
                  className="cursor-pointer px-5 py-2.5 bg-[#D9383A] hover:bg-[#C52B2D] text-white rounded-xl font-black shadow-xs"
                >
                  {t('admin.save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal: Advance Order Status */}
      <ConfirmModal
        isOpen={!!statusConfirm}
        title="Xác nhận cập nhật trạng thái đơn"
        variant="primary"
        confirmText="Xác nhận chuyển"
        cancelText="Hủy"
        message={
          statusConfirm ? (
            <div className="space-y-1.5">
              <p>
                Bạn có chắc chắn muốn chuyển trạng thái đơn hàng <strong className="font-mono text-stone-900">{statusConfirm.order.orderNumber}</strong>?
              </p>
              <div className="flex items-center gap-2 pt-1">
                <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-stone-100 text-stone-700">
                  {statusConfirm.order.status}
                </span>
                <span>➔</span>
                <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#D9383A] text-white">
                  {statusConfirm.nextStatus}
                </span>
              </div>
            </div>
          ) : ''
        }
        onConfirm={handleConfirmAdvanceStatus}
        onCancel={() => setStatusConfirm(null)}
      />

      {/* Confirmation Modal: Reset Mock Data */}
      <ConfirmModal
        isOpen={resetConfirmOpen}
        title="Xác nhận đặt lại dữ liệu"
        variant="warning"
        confirmText="Khôi phục ngay"
        cancelText="Hủy bỏ"
        message="Hành động này sẽ khôi phục toàn bộ thực đơn, tài khoản và đơn hàng mẫu về trạng thái gốc của hệ thống. Bạn có chắc chắn muốn tiếp tục?"
        onConfirm={handleResetMockData}
        onCancel={() => setResetConfirmOpen(false)}
      />
    </div>
  );
};
