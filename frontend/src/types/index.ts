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
  cashierName?: string;
  createdAt: string;
  updatedAt: string;
}

export type AppRole = 'customer' | 'seller' | 'admin';
