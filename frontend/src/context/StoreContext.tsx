import React, { createContext, useContext, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Category,
  Product,
  Order,
  CartItem,
  CartCustomization,
  AppRole,
  LanguageCode,
  MultiLangText,
  OrderStatus,
  User,
  Voucher,
  DeliveryAddress,
  CustomerPageView,
  CreateOrderRequest
} from '../types';
import { productService } from '../services/productService';
import { orderService } from '../services/orderService';
import { financeService } from '../services/financeService';
import { voucherService } from '../services/voucherService';
import { userService } from '../services/userService';
import { addressService } from '../services/addressService';
import { isMockEnabled, setMockEnabled } from '../services/config';
import { MockStorage } from '../mock/mockStorage';
import { formatCurrency as formatVND, formatVNDNumber, parseVND } from '../utils/format';
import { canRoleAccessPortal } from '../utils/rbac';

export { formatVNDNumber, parseVND };

interface NotificationState {
  id: number;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title?: string;
}

interface StoreContextType {
  role: AppRole;
  setRole: (role: AppRole) => void;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  isMock: boolean;
  toggleMock: (enabled?: boolean) => void;
  // User & Auth
  currentUser: User | null;
  loginWithGoogle: (
    email: string,
    name?: string,
    avatarUrl?: string,
    options?: { googleId?: string; idToken?: string; mode?: 'LOGIN' | 'REGISTER' | 'GENERAL' }
  ) => Promise<User>;
  loginStaff: (email: string, password: string, requiredRole: 'ADMIN' | 'SELLER' | 'ACCOUNTANT') => Promise<User>;
  sendPhoneOtp: (phone: string, name?: string, type?: 'REGISTER' | 'LOGIN' | 'GENERAL') => Promise<{ success: boolean; cooldownSeconds: number; debugOtp?: string; message: string }>;
  loginWithPhoneOtp: (phone: string, otp: string, name?: string, type?: 'REGISTER' | 'LOGIN' | 'GENERAL') => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  isProfileModalOpen: boolean;
  setIsProfileModalOpen: (open: boolean) => void;
  isVoucherShopOpen: boolean;
  setIsVoucherShopOpen: (open: boolean) => void;
  // Catalog & Orders
  categories: Category[];
  products: Product[];
  orders: Order[];
  selectedCategory: string;
  setSelectedCategory: (catId: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedFilter: 'all' | 'spicy' | 'combo';
  setSelectedFilter: (filter: 'all' | 'spicy' | 'combo') => void;
  // Customer Dedicated Pages Navigation
  customerView: CustomerPageView;
  setCustomerView: (view: CustomerPageView) => void;
  activeProduct: Product | null;
  setActiveProduct: (product: Product | null) => void;
  viewProductDetail: (product: Product) => void;
  activeOrder: Order | null;
  setActiveOrder: (order: Order | null) => void;
  goToHome: () => void;
  goToCheckout: () => void;
  goToCart: () => void;
  goToOrderHistory: () => void;
  goToProfile: (tab?: 'orders' | 'addresses' | 'vouchers') => void;
  goToAddresses: () => void;
  goToLogin: () => void;
  goToRegister: () => void;
  profileInitialTab: 'orders' | 'addresses' | 'vouchers';
  setProfileInitialTab: (tab: 'orders' | 'addresses' | 'vouchers') => void;
  goToVouchers: () => void;
  reorder: (order: Order) => void;
  // Saved Delivery Addresses
  savedAddresses: DeliveryAddress[];
  selectedAddressId: number | null;
  setSelectedAddressId: (id: number | null) => void;
  addSavedAddress: (addressData: Omit<DeliveryAddress, 'id' | 'publicId' | 'createdAt'>) => DeliveryAddress;
  updateSavedAddress: (id: number, data: Partial<DeliveryAddress>) => void;
  deleteSavedAddress: (id: number) => void;
  setDefaultSavedAddress: (id: number) => void;
  getSelectedDeliveryAddress: () => DeliveryAddress | null;
  // Cart
  cart: CartItem[];
  addToCart: (product: Product, quantity: number, customization?: CartCustomization) => void;
  updateCartItemQty: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  // Vouchers & Points
  vouchers: Voucher[];
  appliedVoucher: Voucher | null;
  applyVoucher: (code: string) => { success: boolean; message: string };
  removeVoucher: () => void;
  pointsToUse: number;
  setPointsToUse: (points: number) => void;
  redeemVoucher: (voucherCode: string) => { success: boolean; message: string };
  voucherDiscountAmount: number;
  pointsDiscountAmount: number;
  cartDiscount: number;
  cartSubtotal: number;
  cartTax: number;
  cartDeliveryFee: number;
  cartTotal: number;
  cartItemCount: number;
  potentialPointsEarned: number;
  // Modals & Actions
  isCartDrawerOpen: boolean;
  setIsCartDrawerOpen: (open: boolean) => void;
  placeOrder: (orderData: CreateOrderRequest) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  reconcileOrderPayment: (orderId: string, paymentStatus: Order['paymentStatus']) => Promise<Order | null>;
  refreshOrders: () => Promise<void>;
  syncUpdatedOrder: (updatedOrder: Order) => void;
  updateProduct: (product: Product) => Promise<void>;
  toggleProductStock: (productId: string) => Promise<void>;
  uploadImage: (file: File, folder?: string) => Promise<string>;
  notifications: NotificationState[];
  showNotification: (message: string, type?: NotificationState['type'], title?: string) => void;
  dismissNotification: (id?: number) => void;
  getLocalizedText: (textObj?: MultiLangText | string) => string;
  formatCurrency: (amount: number, unit?: string) => string;
}

const getPathForState = (
  r: AppRole,
  cv: CustomerPageView,
  prod?: Product | null,
  ord?: Order | null,
  tab?: 'orders' | 'addresses' | 'vouchers'
): string => {
  if (r === 'seller') return '/pos';
  if (r === 'admin') return '/admin';
  if (r === 'accountant') return '/accountant';
  switch (cv) {
    case 'cart':
      return '/cart';
    case 'checkout':
      return '/checkout';
    case 'order_history':
      return '/order-history';
    case 'profile':
      return tab && tab !== 'orders' ? `/profile?tab=${tab}` : '/profile';
    case 'vouchers':
      return '/vouchers';
    case 'login':
      return '/login';
    case 'register':
      return '/register';
    case 'order_success':
      return ord ? `/order-tracking?id=${ord.publicId}` : '/order-tracking';
    case 'product_detail':
      return prod ? `/product/${prod.code || prod.publicId}` : '/';
    case 'menu':
    default:
      return '/';
  }
};

const parseRouteFromLocation = (): {
  role: AppRole;
  customerView: CustomerPageView;
  productParam?: string;
  orderParam?: string;
  initialTab?: 'orders' | 'addresses' | 'vouchers';
} => {
  if (typeof window === 'undefined') {
    return { role: 'customer', customerView: 'menu' };
  }
  const path = window.location.pathname.replace(/\/$/, '') || '/';
  const urlParams = new URLSearchParams(window.location.search);
  const tabParam = urlParams.get('tab');
  const validTab: 'orders' | 'addresses' | 'vouchers' | undefined =
    tabParam === 'addresses' || tabParam === 'vouchers' || tabParam === 'orders'
      ? tabParam
      : undefined;

  if (path === '/pos') return { role: 'seller', customerView: 'menu' };
  if (path === '/admin') return { role: 'admin', customerView: 'menu' };
  if (path === '/accountant' || path === '/finance') return { role: 'accountant', customerView: 'menu' };
  if (path === '/cart') return { role: 'customer', customerView: 'cart' };
  if (path === '/checkout') return { role: 'customer', customerView: 'checkout' };
  if (path === '/order-history' || path === '/orders') return { role: 'customer', customerView: 'order_history' };
  if (path === '/profile' || path === '/account') {
    return { role: 'customer', customerView: 'profile', initialTab: validTab || 'orders' };
  }
  if (path === '/addresses' || path === '/address') {
    return { role: 'customer', customerView: 'profile', initialTab: 'addresses' };
  }
  if (path === '/vouchers' || path === '/voucher') {
    return { role: 'customer', customerView: 'vouchers' };
  }
  if (path === '/login' || path === '/signin') {
    return { role: 'customer', customerView: 'login' };
  }
  if (path === '/register' || path === '/signup') {
    return { role: 'customer', customerView: 'register' };
  }
  if (path === '/order-tracking' || path.startsWith('/order/')) {
    const ordId = urlParams.get('id') || path.replace('/order/', '').trim() || undefined;
    return { role: 'customer', customerView: 'order_success', orderParam: ordId };
  }
  if (path.startsWith('/product/')) {
    const prodId = path.replace('/product/', '').trim();
    return { role: 'customer', customerView: 'product_detail', productParam: prodId };
  }
  return { role: 'customer', customerView: 'menu' };
};

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { i18n, t } = useTranslation();
  const initialRoute = parseRouteFromLocation();
  const [role, setRoleState] = useState<AppRole>(initialRoute.role);
  const [language, setLangState] = useState<LanguageCode>((i18n.language as LanguageCode) || 'vi');
  const [isMock, setIsMock] = useState<boolean>(isMockEnabled());

  // User auth state
  const [currentUser, setCurrentUser] = useState<User | null>(MockStorage.getCurrentUser());
  const [isAuthModalOpen, setIsAuthModalOpenState] = useState<boolean>(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState<boolean>(false);
  const [isVoucherShopOpen, setIsVoucherShopOpen] = useState<boolean>(false);

  // Vouchers & Points state
  const [vouchers, setVouchers] = useState<Voucher[]>(MockStorage.getVouchers());
  const [appliedVoucher, setAppliedVoucher] = useState<Voucher | null>(null);
  const [pointsToUse, setPointsToUseState] = useState<number>(0);

  // Store catalog state
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'spicy' | 'combo'>('all');
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('chickenfun_cart');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem('chickenfun_cart', JSON.stringify(cart));
    } catch {}
  }, [cart]);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState<boolean>(false);
  const [notifications, setNotifications] = useState<NotificationState[]>([]);

  // Customer Dedicated Pages Navigation state
  const [customerView, setCustomerViewState] = useState<CustomerPageView>(initialRoute.customerView);
  const [profileInitialTab, setProfileInitialTab] = useState<'orders' | 'addresses' | 'vouchers'>(
    initialRoute.initialTab || 'orders'
  );
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [activeOrder, setActiveOrderState] = useState<Order | null>(null);

  // Helper to synchronize browser URL
  const syncBrowserUrl = (
    r: AppRole,
    cv: CustomerPageView,
    prod?: Product | null,
    ord?: Order | null,
    tab?: 'orders' | 'addresses' | 'vouchers'
  ) => {
    if (typeof window === 'undefined') return;
    const target = getPathForState(r, cv, prod, ord, tab);
    const current = window.location.pathname + (window.location.search ? window.location.search : '');
    if (current !== target) {
      window.history.pushState({ role: r, customerView: cv, tab }, '', target);
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem('chickenfun_role', role);
    } catch {}
  }, [role]);

  const setRole = (newRole: AppRole) => {
    try {
      localStorage.setItem('chickenfun_role', newRole);
    } catch {}
    setRoleState(newRole);
    const cv = newRole === 'customer' ? customerView : 'menu';
    syncBrowserUrl(newRole, cv, activeProduct, activeOrder, profileInitialTab);
    if (
      (newRole === 'seller' || newRole === 'admin' || newRole === 'accountant') &&
      canRoleAccessPortal(currentUser?.role, newRole, Boolean(currentUser))
    ) {
      orderService.getOrders().then((ords) => {
        if (ords) setOrders(ords);
      }).catch(() => {});
    }
  };

  const setCustomerView = (newView: CustomerPageView) => {
    setRoleState('customer');
    setCustomerViewState(newView);
    syncBrowserUrl('customer', newView, activeProduct, activeOrder, profileInitialTab);
  };

  const setActiveOrder = (ord: Order | null) => {
    setActiveOrderState(ord);
    if (ord && customerView === 'order_success') {
      syncBrowserUrl('customer', 'order_success', undefined, ord);
    }
  };

  // Browser Back & Forward PopState Event Listener
  useEffect(() => {
    const handlePopState = () => {
      const route = parseRouteFromLocation();
      setRoleState(route.role);
      setCustomerViewState(route.customerView);
      if (route.initialTab) {
        setProfileInitialTab(route.initialTab);
      }

      if (route.productParam && products.length > 0) {
        const found = products.find(
          (p) =>
            p.code.toLowerCase() === route.productParam?.toLowerCase() ||
            p.publicId === route.productParam ||
            p.id === route.productParam
        );
        if (found) setActiveProduct(found);
      }

      if (route.orderParam && orders.length > 0) {
        const found = orders.find(
          (o) => o.publicId === route.orderParam || o.id === route.orderParam
        );
        if (found) setActiveOrderState(found);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [products, orders]);

  // Initial deep link resolution for products and orders
  useEffect(() => {
    const route = parseRouteFromLocation();
    if (route.productParam && products.length > 0) {
      const found = products.find(
        (p) =>
          p.code.toLowerCase() === route.productParam?.toLowerCase() ||
          p.publicId === route.productParam ||
          p.id === route.productParam
      );
      if (found) setActiveProduct(found);
    }

    if (route.orderParam && orders.length > 0) {
      const found = orders.find(
        (o) => o.publicId === route.orderParam || o.id === route.orderParam
      );
      if (found) setActiveOrderState(found);
    }
  }, [products, orders]);

  // Saved Delivery Addresses state
  const [savedAddresses, setSavedAddresses] = useState<DeliveryAddress[]>(
    MockStorage.getAddresses(currentUser?.publicId)
  );
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(() => {
    const list = MockStorage.getAddresses(currentUser?.publicId);
    const def = list.find((a) => a.isDefault);
    return def ? def.id : list[0]?.id || null;
  });

  // When currentUser changes, reload saved addresses
  useEffect(() => {
    if (currentUser?.publicId && !isMockEnabled()) {
      addressService.getAddresses(currentUser.publicId).then((list) => {
        if (list && list.length > 0) {
          setSavedAddresses(list);
          const def = list.find((a) => a.isDefault);
          setSelectedAddressId(def ? def.id : list[0]?.id || null);
        } else {
          const mList = MockStorage.getAddresses(currentUser.publicId);
          setSavedAddresses(mList);
          const def = mList.find((a) => a.isDefault);
          setSelectedAddressId(def ? def.id : mList[0]?.id || null);
        }
      }).catch(() => {
        const mList = MockStorage.getAddresses(currentUser.publicId);
        setSavedAddresses(mList);
        const def = mList.find((a) => a.isDefault);
        setSelectedAddressId(def ? def.id : mList[0]?.id || null);
      });
    } else {
      const mList = MockStorage.getAddresses(currentUser?.publicId);
      setSavedAddresses(mList);
      const def = mList.find((a) => a.isDefault);
      setSelectedAddressId(def ? def.id : mList[0]?.id || null);
    }
  }, [currentUser, isMock]);

  const viewProductDetail = (product: Product) => {
    setActiveProduct(product);
    setRoleState('customer');
    setCustomerViewState('product_detail');
    syncBrowserUrl('customer', 'product_detail', product, null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToHome = () => {
    setRoleState('customer');
    setCustomerViewState('menu');
    setActiveProduct(null);
    setActiveOrderState(null);
    setSelectedCategory('all');
    setSearchQuery('');
    setSelectedFilter('all');
    syncBrowserUrl('customer', 'menu', null, null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToCheckout = () => {
    setRoleState('customer');
    setCustomerViewState('checkout');
    syncBrowserUrl('customer', 'checkout', activeProduct, activeOrder);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToCart = () => {
    setRoleState('customer');
    setCustomerViewState('cart');
    syncBrowserUrl('customer', 'cart', activeProduct, activeOrder);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToOrderHistory = () => {
    setRoleState('customer');
    setCustomerViewState('order_history');
    syncBrowserUrl('customer', 'order_history', activeProduct, activeOrder);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const reorder = (order: Order) => {
    if (!order.items || order.items.length === 0) return;
    let count = 0;
    order.items.forEach((item) => {
      const prod = products.find((p) => p.id === item.productId || p.publicId === item.productPublicId);
      if (prod) {
        addToCart(prod, item.quantity);
        count += item.quantity;
      }
    });
    goToCart();
    showNotification(t('messages.reorderSuccess', `Đã thêm ${count} món vào giỏ hàng!`), 'success');
  };

  const goToProfile = (tab: 'orders' | 'addresses' | 'vouchers' = 'orders') => {
    setRoleState('customer');
    setProfileInitialTab(tab);
    setCustomerViewState('profile');
    syncBrowserUrl('customer', 'profile', activeProduct, activeOrder, tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToAddresses = () => {
    goToProfile('addresses');
  };

  const goToVouchers = () => {
    setRoleState('customer');
    setCustomerViewState('vouchers');
    syncBrowserUrl('customer', 'vouchers', activeProduct, activeOrder);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToLogin = () => {
    setRoleState('customer');
    setCustomerViewState('login');
    syncBrowserUrl('customer', 'login', activeProduct, activeOrder);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToRegister = () => {
    setRoleState('customer');
    setCustomerViewState('register');
    syncBrowserUrl('customer', 'register', activeProduct, activeOrder);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setIsAuthModalOpen = (open: boolean) => {
    if (open) {
      goToLogin();
    } else {
      setIsAuthModalOpenState(false);
    }
  };

  const addSavedAddress = (
    addressData: Omit<DeliveryAddress, 'id' | 'publicId' | 'createdAt'>
  ): DeliveryAddress => {
    const created = MockStorage.addAddress(addressData);
    const list = MockStorage.getAddresses(currentUser?.publicId);
    setSavedAddresses(list);
    setSelectedAddressId(created.id);
    showNotification(t('address.addressSavedSuccess'), 'success');
    if (!isMockEnabled()) {
      addressService.createAddress(addressData).then(() => {
        if (currentUser?.publicId) {
          addressService.getAddresses(currentUser.publicId).then((bList) => {
            if (bList.length > 0) setSavedAddresses(bList);
          });
        }
      }).catch((e) => console.warn('Sync address to backend error:', e));
    }
    return created;
  };

  const updateSavedAddress = (id: number, data: Partial<DeliveryAddress>) => {
    MockStorage.updateAddress(id, data);
    const list = MockStorage.getAddresses(currentUser?.publicId);
    setSavedAddresses(list);
    showNotification(t('address.addressSavedSuccess'), 'success');
  };

  const deleteSavedAddress = (id: number) => {
    MockStorage.deleteAddress(id);
    const list = MockStorage.getAddresses(currentUser?.publicId);
    setSavedAddresses(list);
    if (selectedAddressId === id) {
      const def = list.find((a) => a.isDefault);
      setSelectedAddressId(def ? def.id : list[0]?.id || null);
    }
    showNotification(t('address.addressDeletedSuccess'), 'info');
    if (!isMockEnabled()) {
      addressService.deleteAddress(id).catch((e) => console.warn('Delete address backend error:', e));
    }
  };

  const setDefaultSavedAddress = (id: number) => {
    if (currentUser?.publicId) {
      MockStorage.setDefaultAddress(id, currentUser.publicId);
      const list = MockStorage.getAddresses(currentUser.publicId);
      setSavedAddresses(list);
      setSelectedAddressId(id);
      showNotification(t('address.defaultUpdated'), 'success');
      if (!isMockEnabled()) {
        addressService.setDefaultAddress(id, currentUser.publicId).catch((e) => console.warn('Set default address backend error:', e));
      }
    }
  };

  const getSelectedDeliveryAddress = (): DeliveryAddress | null => {
    return savedAddresses.find((a) => a.id === selectedAddressId) || null;
  };

  // Load initial data
  const loadData = async () => {
    try {
      const [cats, prods, ords, vchs] = await Promise.all([
        productService.getCategories(),
        productService.getProducts(),
        orderService.getOrders(),
        voucherService.getActiveVouchers()
      ]);
      setCategories(cats || []);
      setProducts(prods || []);
      setOrders(ords || []);
      setVouchers(vchs && vchs.length > 0 ? vchs : MockStorage.getVouchers());
      setCurrentUser(MockStorage.getCurrentUser());
    } catch (err) {
      console.error('Error loading initial store data:', err);
      setVouchers(MockStorage.getVouchers());
      setCurrentUser(MockStorage.getCurrentUser());
    }
  };

  useEffect(() => {
    loadData();
  }, [isMock]);

  const showNotification = (
    message: string,
    type: NotificationState['type'] = 'success',
    title?: string
  ) => {
    const id = Date.now();
    setNotifications((prev) => [...prev, { id, message, type, title }]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 4500);
  };

  const dismissNotification = (id?: number) => {
    if (id !== undefined) {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    } else {
      setNotifications((prev) => prev.slice(0, -1));
    }
  };

  const setLanguage = (lang: LanguageCode) => {
    i18n.changeLanguage(lang);
    setLangState(lang);
    localStorage.setItem('chickenfun_lang', lang);
  };

  const toggleMock = (enabled?: boolean) => {
    const nextVal = enabled !== undefined ? enabled : !isMock;
    setIsMock(nextVal);
    setMockEnabled(nextVal);
    showNotification(t('messages.mockToggled'), 'info');
  };

  const getLocalizedText = (textObj?: MultiLangText | string): string => {
    if (!textObj) return '';
    if (typeof textObj === 'string') return textObj;
    return textObj[language] || textObj.vi || textObj.en || '';
  };

  const formatCurrency = (amount: number, unit = 'VNĐ'): string => {
    return formatVND(amount, unit);
  };

  // Google / Staff Login / Logout
  const loginWithGoogle = async (
    email: string,
    name?: string,
    avatarUrl?: string,
    options?: { googleId?: string; idToken?: string; mode?: 'LOGIN' | 'REGISTER' | 'GENERAL' }
  ): Promise<User> => {
    try {
      const user = await userService.loginWithGoogle(
        email,
        name,
        avatarUrl,
        options?.googleId,
        options?.idToken,
        options?.mode
      );
      setCurrentUser(user);
      setIsAuthModalOpen(false);
      showNotification(t('auth.loginSuccess'), 'success');
      return user;
    } catch (err: any) {
      console.warn('Google login rejected or error:', err);
      showNotification(err?.message || 'Đăng nhập Google thất bại', 'error');
      throw err;
    }
  };

  const loginStaff = async (
    email: string,
    password: string,
    requiredRole: 'ADMIN' | 'SELLER' | 'ACCOUNTANT'
  ): Promise<User> => {
    const user = await userService.loginStaff(email, password, requiredRole);
    setCurrentUser(user);
    showNotification(t('auth.loginSuccess'), 'success');
    orderService.getOrders().then((ords) => {
      if (ords) setOrders(ords);
    }).catch(() => {});
    return user;
  };

  const logout = () => {
    MockStorage.logout();
    setCurrentUser(null);
    setPointsToUseState(0);
    setAppliedVoucher(null);
    setIsProfileModalOpen(false);
    showNotification(t('auth.logout'), 'info');
  };

  const sendPhoneOtp = async (phone: string, name?: string, type?: 'REGISTER' | 'LOGIN' | 'GENERAL') => {
    try {
      const res = await userService.sendPhoneOtp(phone, name, type);
      if (res.debugOtp) {
        showNotification(`Mã OTP thử nghiệm: ${res.debugOtp}`, 'info', 'Mã xác thực OTP');
      } else {
        showNotification(res.message || 'Mã OTP đã được gửi!', 'success', 'Gửi OTP');
      }
      return res;
    } catch (err: any) {
      showNotification(err.message || 'Lỗi gửi mã OTP', 'error', 'Không thể gửi OTP');
      throw err;
    }
  };

  const loginWithPhoneOtp = async (phone: string, otp: string, name?: string, type?: 'REGISTER' | 'LOGIN' | 'GENERAL') => {
    try {
      const res = await userService.verifyPhoneOtp(phone, otp, name, type);
      if (res.success && res.user) {
        setCurrentUser(res.user);
        setIsAuthModalOpen(false);
        showNotification(t('auth.loginSuccess', 'Đăng nhập thành công!'), 'success', `Chào mừng ${res.user.name}`);
        return { success: true };
      } else {
        const msg = res.message || 'Mã OTP không hợp lệ';
        showNotification(msg, 'error', 'Xác thực thất bại');
        return { success: false, message: msg };
      }
    } catch (err: any) {
      const msg = err.message || 'Xác thực OTP thất bại';
      showNotification(msg, 'error', 'Lỗi xác thực');
      return { success: false, message: msg };
    }
  };

  // Cart operations
  const addToCart = (product: Product, quantity = 1, customization: CartCustomization = {}) => {
    setCart((prev) => {
      const customKey = JSON.stringify(customization);
      const existingIndex = prev.findIndex(
        (item) => item.productId === product.id && JSON.stringify(item.customization) === customKey
      );

      let extraPrice = 0;
      if (customization.spiceLevel === 'extraHot') extraPrice += 5000;
      if (customization.drink === 'peachTea') extraPrice += 5000;
      if (customization.side === 'pie') extraPrice += 15000;

      const unitPrice = product.price + extraPrice;

      if (existingIndex > -1) {
        const copy = [...prev];
        const updatedQty = copy[existingIndex].quantity + quantity;
        copy[existingIndex] = {
          ...copy[existingIndex],
          quantity: updatedQty,
          totalPrice: updatedQty * unitPrice
        };
        return copy;
      }

      const newItem: CartItem = {
        cartItemId: `item_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        productId: product.id,
        productPublicId: product.publicId || product.id,
        product,
        quantity,
        customization,
        unitPrice,
        totalPrice: unitPrice * quantity
      };
      return [...prev, newItem];
    });

    showNotification(t('messages.itemAdded'), 'success');
  };

  const updateCartItemQty = (cartItemId: string, delta: number) => {
    setCart((prev) => {
      return prev
        .map((item) => {
          if (item.cartItemId === cartItemId) {
            const newQty = item.quantity + delta;
            if (newQty <= 0) return null;
            const unitPrice = item.unitPrice || item.product?.price || 0;
            return {
              ...item,
              quantity: newQty,
              totalPrice: newQty * unitPrice
            };
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  const removeFromCart = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
    showNotification(t('messages.itemRemoved', 'Đã xóa món khỏi giỏ hàng'), 'info');
  };

  const clearCart = () => {
    setCart([]);
    try {
      localStorage.removeItem('chickenfun_cart');
    } catch {}
    setAppliedVoucher(null);
    setPointsToUseState(0);
  };

  // Cart calculations
  const cartSubtotal = cart.reduce((sum, item) => sum + item.totalPrice, 0);
  const cartTax = Math.round(cartSubtotal * 0.08); // 8% VAT
  const cartDeliveryFee = cartSubtotal > 200000 || cartSubtotal === 0 ? 0 : 15000;

  // Voucher discount calculation
  let voucherDiscountAmount = 0;
  if (appliedVoucher) {
    if (cartSubtotal >= appliedVoucher.minOrderAmount) {
      if (appliedVoucher.discountType === 'PERCENT') {
        const discount = Math.round((cartSubtotal * appliedVoucher.discountValue) / 100);
        voucherDiscountAmount = appliedVoucher.maxDiscount
          ? Math.min(discount, appliedVoucher.maxDiscount)
          : discount;
      } else {
        voucherDiscountAmount = appliedVoucher.discountValue;
      }
    } else {
      // Order doesn't meet minimum
      voucherDiscountAmount = 0;
    }
  }

  // Points conversion: 100 points = 100 VND, 1000 points = 1000 VND (1 pt = 1 VND)
  const maxAllowablePointsDiscount = Math.max(0, cartSubtotal + cartTax + cartDeliveryFee - voucherDiscountAmount);
  const pointsDiscountAmount = Math.min(pointsToUse, maxAllowablePointsDiscount);

  const cartDiscount = voucherDiscountAmount + pointsDiscountAmount;
  const cartTotal = Math.max(0, cartSubtotal + cartTax + cartDeliveryFee - cartDiscount);
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const potentialPointsEarned = Math.round(cartSubtotal * 0.05); // 5% cashback in points

  // Voucher actions
  const applyVoucher = (code: string): { success: boolean; message: string } => {
    const cleanCode = (code || '').trim().toUpperCase();
    if (!cleanCode) {
      const msg = 'Vui lòng nhập mã giảm giá trước khi áp dụng';
      showNotification(msg, 'warning', 'Chưa nhập mã voucher');
      return { success: false, message: msg };
    }

    if (cart.length === 0 || cartSubtotal <= 0) {
      const msg = 'Giỏ hàng đang trống, vui lòng chọn món trước khi áp dụng voucher';
      showNotification(msg, 'warning', 'Giỏ hàng trống');
      return { success: false, message: msg };
    }

    if (appliedVoucher && appliedVoucher.code.toUpperCase() === cleanCode) {
      const msg = `Mã giảm giá ${cleanCode} đã được áp dụng trong đơn hàng này`;
      showNotification(msg, 'info', 'Đã áp dụng');
      return { success: true, message: msg };
    }

    const found = vouchers.find((v) => v.code.toUpperCase() === cleanCode);
    if (!found) {
      const msg = `Mã giảm giá "${cleanCode}" không tồn tại trên hệ thống!`;
      showNotification(msg, 'error', 'Mã không tồn tại');
      return { success: false, message: msg };
    }

    if (!found.isActive) {
      const msg = `Mã giảm giá "${found.code}" hiện đang tạm ngừng hoạt động!`;
      showNotification(msg, 'error', 'Voucher tạm khóa');
      return { success: false, message: msg };
    }

    if (found.expiresAt && new Date(found.expiresAt) < new Date()) {
      const msg = `Mã giảm giá "${found.code}" đã quá hạn sử dụng!`;
      showNotification(msg, 'error', 'Voucher hết hạn');
      return { success: false, message: msg };
    }

    if (cartSubtotal < found.minOrderAmount) {
      const msg = `Đơn hàng chưa đạt giá trị tối thiểu ${formatCurrency(found.minOrderAmount)} để áp dụng voucher này!`;
      showNotification(msg, 'warning', 'Chưa đủ điều kiện');
      return { success: false, message: msg };
    }

    setAppliedVoucher(found);
    const msg = t('messages.voucherApplied', { code: found.code });
    showNotification(msg, 'success', 'Áp dụng thành công');
    return { success: true, message: msg };
  };

  const removeVoucher = () => {
    if (appliedVoucher) {
      const code = appliedVoucher.code;
      setAppliedVoucher(null);
      showNotification(`Đã gỡ bỏ mã giảm giá ${code} khỏi giỏ hàng`, 'info', 'Đã hủy voucher');
    }
  };

  const setPointsToUse = (pts: number) => {
    if (!currentUser) {
      showNotification(t('points.mustLoginForPoints'), 'warning', 'Cần đăng nhập');
      return;
    }
    const safePts = Math.max(0, Math.min(pts, currentUser.points));
    setPointsToUseState(safePts);
    if (safePts > 0) {
      showNotification(
        t('messages.pointsApplied', {
          points: safePts.toLocaleString(),
          amount: safePts.toLocaleString()
        }),
        'success',
        'Áp dụng điểm thưởng'
      );
    }
  };

  const redeemVoucher = (voucherCode: string): { success: boolean; message: string } => {
    if (!currentUser) {
      const msg = t('points.mustLoginForPoints');
      showNotification(msg, 'warning', 'Cần đăng nhập');
      return { success: false, message: msg };
    }
    const cleanCode = (voucherCode || '').trim().toUpperCase();
    const targetVoucher = vouchers.find((v) => v.code.toUpperCase() === cleanCode);
    if (!targetVoucher) {
      const msg = 'Mã voucher không tồn tại trong hệ thống';
      showNotification(msg, 'error', 'Không tìm thấy voucher');
      return { success: false, message: msg };
    }
    if (!targetVoucher.isActive) {
      const msg = 'Voucher này hiện đã tạm ngừng hoạt động';
      showNotification(msg, 'error', 'Voucher không khả dụng');
      return { success: false, message: msg };
    }
    if (targetVoucher.pointsCost > 0 && currentUser.points < targetVoucher.pointsCost) {
      const msg = `Bạn cần có tối thiểu ${targetVoucher.pointsCost.toLocaleString()} điểm để đổi (hiện có ${currentUser.points.toLocaleString()} điểm)`;
      showNotification(msg, 'warning', 'Không đủ điểm thưởng');
      return { success: false, message: msg };
    }

    const result = MockStorage.redeemVoucher(cleanCode, currentUser.publicId);
    if (result.success) {
      setCurrentUser(MockStorage.getCurrentUser());
      const msg = t(result.messageKey);
      showNotification(msg, 'success', 'Đổi voucher thành công');
      return { success: true, message: msg };
    } else {
      const msg = t(result.messageKey);
      showNotification(msg, 'error', 'Đổi voucher thất bại');
      return { success: false, message: msg };
    }
  };

  // Order actions
  const placeOrder = async (
    orderData: CreateOrderRequest
  ): Promise<Order> => {
    if (!orderData.items || orderData.items.length === 0) {
      const msg = 'Đơn hàng phải có ít nhất 1 món ăn!';
      showNotification(msg, 'error', 'Đơn hàng trống');
      throw new Error(msg);
    }

    if (orderData.orderType === 'DELIVERY' && (!orderData.deliveryAddress || !orderData.customerPhone)) {
      const msg = 'Vui lòng cung cấp đầy đủ địa chỉ giao hàng và số điện thoại người nhận!';
      showNotification(msg, 'warning', 'Thiếu thông tin giao hàng');
      throw new Error(msg);
    }

    const enrichedOrderData: CreateOrderRequest = {
      ...orderData,
      userPublicId: currentUser?.publicId,
      voucherCode: appliedVoucher?.code,
      voucherDiscount: voucherDiscountAmount,
      pointsUsed: pointsToUse,
      pointsDiscount: pointsDiscountAmount,
      pointsEarned: potentialPointsEarned
    };

    try {
      const created = await orderService.createOrder(enrichedOrderData);
      setOrders((prev) => [created, ...prev]);
      // Refresh user state (earned/spent points)
      setCurrentUser(MockStorage.getCurrentUser());
      showNotification(t('messages.orderCreated'), 'success', 'Đặt hàng thành công');
      return created;
    } catch (err: any) {
      const msg = err?.message || 'Không thể tạo đơn hàng. Vui lòng kiểm tra lại kết nối hoặc thông tin đơn hàng!';
      showNotification(msg, 'error', 'Lỗi đặt hàng');
      throw err;
    }
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    const updated = await orderService.updateOrderStatus(orderId, status);
    if (updated) {
      setOrders((prev) => prev.map((o) => (o.id === orderId || o.publicId === orderId ? updated : o)));
      showNotification(t('messages.statusUpdated'), 'info');
    }
  };

  const refreshOrders = async () => {
    const ords = await orderService.getOrders();
    if (ords) setOrders(ords);
  };

  const reconcileOrderPayment = async (
    orderId: string,
    paymentStatus: Order['paymentStatus']
  ): Promise<Order | null> => {
    const updated = await financeService.reconcilePaymentStatus(orderId, paymentStatus);
    if (updated) {
      syncUpdatedOrder(updated);
      showNotification(
        t('accountant.msgReconciled', {
          status: paymentStatus,
          orderNumber: updated.orderNumber
        }),
        'success'
      );
    }
    return updated;
  };

  const syncUpdatedOrder = (updatedOrder: Order) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === updatedOrder.id || o.publicId === updatedOrder.publicId ? updatedOrder : o
      )
    );
    setActiveOrderState((prev) => {
      if (prev && (prev.id === updatedOrder.id || prev.publicId === updatedOrder.publicId)) {
        return updatedOrder;
      }
      return prev;
    });
  };

  const updateProduct = async (product: Product) => {
    const updated = await productService.updateProduct(product);
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    showNotification(t('messages.productUpdated'), 'success');
  };

  const toggleProductStock = async (productId: string) => {
    const updated = await productService.toggleStock(productId);
    if (updated) {
      setProducts((prev) => prev.map((p) => (p.id === productId ? updated : p)));
      showNotification(t('messages.productUpdated'), 'info');
    }
  };

  const uploadImage = async (file: File, folder = 'products'): Promise<string> => {
    try {
      const url = await productService.uploadImage(file, folder);
      showNotification('Tải ảnh lên thành công!', 'success', 'Lưu trữ hình ảnh');
      return url;
    } catch (err: any) {
      showNotification(err.message || 'Lỗi tải ảnh lên', 'error', 'Tải ảnh thất bại');
      throw err;
    }
  };

  return (
    <StoreContext.Provider
      value={{
        role,
        setRole,
        language,
        setLanguage,
        isMock,
        toggleMock,
        currentUser,
        loginWithGoogle,
        loginStaff,
        sendPhoneOtp,
        loginWithPhoneOtp,
        logout,
        isAuthModalOpen,
        setIsAuthModalOpen,
        isProfileModalOpen,
        setIsProfileModalOpen,
        isVoucherShopOpen,
        setIsVoucherShopOpen,
        categories,
        products,
        orders,
        selectedCategory,
        setSelectedCategory,
        searchQuery,
        setSearchQuery,
        selectedFilter,
        setSelectedFilter,
        customerView,
        setCustomerView,
        activeProduct,
        setActiveProduct,
        viewProductDetail,
        activeOrder,
        setActiveOrder,
        goToHome,
        goToCheckout,
        goToCart,
        goToOrderHistory,
        goToProfile,
        goToAddresses,
        goToLogin,
        goToRegister,
        profileInitialTab,
        setProfileInitialTab,
        goToVouchers,
        reorder,
        savedAddresses,
        selectedAddressId,
        setSelectedAddressId,
        addSavedAddress,
        updateSavedAddress,
        deleteSavedAddress,
        setDefaultSavedAddress,
        getSelectedDeliveryAddress,
        cart,
        addToCart,
        updateCartItemQty,
        removeFromCart,
        clearCart,
        vouchers,
        appliedVoucher,
        applyVoucher,
        removeVoucher,
        pointsToUse,
        setPointsToUse,
        redeemVoucher,
        voucherDiscountAmount,
        pointsDiscountAmount,
        cartDiscount,
        cartSubtotal,
        cartTax,
        cartDeliveryFee,
        cartTotal,
        cartItemCount,
        potentialPointsEarned,
        isCartDrawerOpen,
        setIsCartDrawerOpen,
        placeOrder,
        updateOrderStatus,
        reconcileOrderPayment,
        refreshOrders,
        syncUpdatedOrder,
        updateProduct,
        toggleProductStock,
        uploadImage,
        notifications,
        showNotification,
        dismissNotification,
        getLocalizedText,
        formatCurrency
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = (): StoreContextType => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
