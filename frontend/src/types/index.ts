export type LanguageCode = 'vi' | 'en' | 'ko';

export interface MultiLangText {
  vi: string;
  en: string;
  ko: string;
}

export interface User {
  id: number; // Internal ID for backend/DB
  publicId: string; // Public ID exposed externally: e.g. "usr_ckf982a7"
  googleId: string;
  email: string;
  name: string;
  avatarUrl: string;
  points: number; // Total points balance (1 pt = 1 VND)
  phone?: string;
  address?: string;
  role: AppRole;
  createdAt: string;
}

export type AddressLabel = 'HOME' | 'OFFICE' | 'OTHER';

export interface DeliveryAddress {
  id: number; // Internal ID
  publicId: string; // Public ID: e.g. "addr_an_home_01"
  userId: number;
  userPublicId: string;
  recipientName: string;
  phoneNumber: string;
  addressLine: string; // Số nhà, tên đường
  ward?: string; // Phường / Xã
  district?: string; // Quận / Huyện
  city?: string; // Tỉnh / Thành phố
  label: AddressLabel;
  isDefault: boolean;
  notes?: string;
  createdAt: string;
}

export type CustomerPageView =
  | 'menu'
  | 'product_detail'
  | 'cart'
  | 'checkout'
  | 'order_success'
  | 'profile'
  | 'vouchers'
  | 'order_history'
  | 'login'
  | 'register';

export interface Voucher {
  id: number; // Internal ID
  publicId: string; // Public ID: e.g. "vch_jollifan10"
  code: string; // Voucher Promo Code
  title: MultiLangText;
  description: MultiLangText;
  discountType: 'PERCENT' | 'FIXED';
  discountValue: number; // e.g., 10 for 10%, or 50000 for 50,000 VND
  minOrderAmount: number;
  maxDiscount?: number;
  pointsCost: number; // Cost in points to redeem (0 = free public voucher)
  isActive: boolean;
  expiresAt?: string;
}

export interface Category {
  id: string; // Internal or backward-compatible ID
  publicId: string; // Public ID exposed externally
  code: string;
  name: MultiLangText;
  icon: string;
  sortOrder: number;
  isActive?: boolean;
}

export type OptionType = 'SPICE' | 'SIZE' | 'SIDE' | 'DRINK';

export interface ProductOption {
  id: string;
  publicId: string;
  optionType: OptionType;
  name: MultiLangText;
  extraPrice: number;
  isDefault?: boolean;
}

export interface Product {
  id: string; // Internal ID
  publicId: string; // Public ID exposed externally
  categoryId: string;
  code: string;
  name: MultiLangText;
  description: MultiLangText;
  price: number;
  imageUrl: string;
  isSpicy: boolean;
  isCombo: boolean;
  inStock: boolean;
  calories?: number;
  options?: ProductOption[];
}

export interface CartCustomization {
  spiceLevel?: string;
  size?: string;
  side?: string;
  drink?: string;
  customerNote?: string;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  productPublicId: string;
  product: Product;
  quantity: number;
  customization: CartCustomization;
  unitPrice: number;
  totalPrice: number;
}

export type OrderType = 'DELIVERY' | 'DINE_IN' | 'TAKEAWAY';

export type OrderStatus =
  | 'PENDING'
  | 'PREPARING'
  | 'READY'
  | 'DELIVERING'
  | 'COMPLETED'
  | 'CANCELLED';

export type PaymentMethod = 'CASH' | 'QR_TRANSFER' | 'CARD';

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED';

export interface CreateOrderItemRequest {
  productPublicId: string;
  productName: MultiLangText;
  unitPrice: number;
  quantity: number;
  customizationNote?: string;
  totalPrice: number;
}

export interface CreateOrderRequest {
  orderType: OrderType;
  userPublicId?: string;
  customerName: string;
  customerPhone?: string;
  deliveryAddress?: string;
  customerNote?: string;
  items: CreateOrderItemRequest[];
  subtotal: number;
  tax: number;
  deliveryFee: number;
  discount: number;
  voucherCode?: string;
  voucherDiscount: number;
  pointsUsed: number;
  pointsDiscount: number;
  pointsEarned?: number;
  totalAmount: number;
  status?: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  cashierName?: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  productPublicId: string;
  productName: MultiLangText;
  unitPrice: number;
  quantity: number;
  customizationNote?: string;
  totalPrice: number;
}

export interface Order {
  id: string; // Internal ID
  publicId: string; // Public ID exposed externally: e.g. "ord_ckf892b1"
  orderNumber: string;
  orderType: OrderType;
  userId?: number;
  userPublicId?: string;
  customerName: string;
  customerPhone?: string;
  deliveryAddress?: string;
  customerNote?: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  deliveryFee: number;
  discount: number; // Total discount (Voucher + Points)
  voucherCode?: string;
  voucherDiscount: number;
  pointsUsed: number;
  pointsDiscount: number;
  pointsEarned: number;
  totalAmount: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentCode?: string;
  sepayTransactionId?: number;
  paidAt?: string;
  cashierName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SepayConfig {
  bankCode: string;
  accountNumber: string;
  accountName: string;
  enabled: boolean;
  qrBaseUrl: string;
}

export type AppRole = 'customer' | 'seller' | 'admin' | 'accountant';

export interface PaymentMethodStat {
  paymentMethod: string;
  orderCount: number;
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
}

export interface OrderTypeStat {
  orderType: string;
  orderCount: number;
  totalAmount: number;
}

export interface DailyRevenuePoint {
  date: string;
  orderCount: number;
  paidRevenue: number;
  pendingRevenue: number;
  discountTotal: number;
  expenseTotal: number;
}

export type ExpenseCategory =
  | 'INGREDIENTS'
  | 'PACKAGING'
  | 'UTILITIES'
  | 'STAFF'
  | 'RENT'
  | 'MARKETING'
  | 'OTHER';

export type ExpenseType = 'PURCHASE' | 'OPERATING';

export interface Expense {
  id: string;
  title: string;
  category: ExpenseCategory | string;
  expenseType: ExpenseType | string;
  amount: number;
  vendor?: string;
  paymentMethod: 'CASH' | 'BANK_TRANSFER' | 'QR_TRANSFER' | string;
  referenceCode?: string;
  expenseDate: string;
  note?: string;
  createdBy?: string;
  createdAt?: string;
}

export interface CreateExpenseRequest {
  title: string;
  category: string;
  expenseType: string;
  amount: number;
  vendor?: string;
  paymentMethod: string;
  referenceCode?: string;
  expenseDate: string;
  note?: string;
  createdBy?: string;
}

export interface ExpenseCategoryStat {
  category: string;
  count: number;
  totalAmount: number;
}

export interface FinanceSummary {
  grossSubtotal: number;
  netPaidRevenue: number;
  pendingReceivable: number;
  cancelledOrFailedAmount: number;
  totalVoucherDiscount: number;
  totalPointsDiscount: number;
  totalDiscount: number;
  totalTax: number;
  totalDeliveryFee: number;
  averageOrderValue: number;
  totalExpenses: number;
  totalPurchaseCost: number;
  totalOperatingCost: number;
  netProfit: number;
  totalOrders: number;
  paidOrders: number;
  pendingOrders: number;
  cancelledOrders: number;
  sepayReconciledCount: number;
  sepayReconciledAmount: number;
  paymentMethodBreakdown: PaymentMethodStat[];
  orderTypeBreakdown: OrderTypeStat[];
  expenseCategoryBreakdown: ExpenseCategoryStat[];
  dailyRevenue: DailyRevenuePoint[];
}

export interface ApiResponse<T> {
  status: number;
  message: string;
  data: T;
  timestamp?: string;
}

export interface PageResponse<T> {
  status: number; // HTTP status code (e.g. 200)
  message?: string;
  content: T[];
  page: number; // 1-based index in frontend
  pageNumber?: number; // 1-based index
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export function paginate<T>(items: T[], page: number = 1, size: number = 10): PageResponse<T> {
  const safeSize = Math.max(1, size);
  const totalElements = items.length;
  const totalPages = Math.ceil(totalElements / safeSize) || 1;
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIndex = (safePage - 1) * safeSize;
  const content = items.slice(startIndex, startIndex + safeSize);
  return {
    status: 200,
    message: 'Success',
    content,
    page: safePage,
    pageNumber: safePage,
    size: safeSize,
    totalElements,
    totalPages,
    first: safePage === 1,
    last: safePage >= totalPages
  };
}
