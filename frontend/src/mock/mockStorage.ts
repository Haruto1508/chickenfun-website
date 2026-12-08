import {
  Category,
  Product,
  Order,
  User,
  Voucher,
  DeliveryAddress,
  PageResponse,
  paginate,
  CreateOrderRequest,
  OrderItem,
  Expense,
  CreateExpenseRequest
} from '../types';
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_USERS,
  INITIAL_VOUCHERS,
  INITIAL_ADDRESSES,
  INITIAL_EXPENSES
} from './mockData';

const STORAGE_KEYS = {
  CATEGORIES: 'chickenfun_mock_categories',
  PRODUCTS: 'chickenfun_mock_products',
  ORDERS: 'chickenfun_mock_orders',
  USERS: 'chickenfun_mock_users',
  CURRENT_USER: 'chickenfun_current_user',
  VOUCHERS: 'chickenfun_mock_vouchers',
  ADDRESSES: 'chickenfun_mock_addresses',
  EXPENSES: 'chickenfun_mock_expenses',
  STAFF_ACCOUNTS: 'chickenfun_mock_staff_accounts',
  LOGGED_OUT: 'chickenfun_logged_out'
};

interface MockStaffCredential {
  user: User;
  password: string;
}

const MOCK_STAFF_ACCOUNTS: MockStaffCredential[] = [
  {
    password: 'Admin@123',
    user: {
      id: 9001,
      publicId: 'usr_admin_master',
      googleId: 'staff_admin_001',
      email: 'admin@chickenfun.vn',
      name: 'Quản Trị Viên ChickenFun',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      points: 100000,
      phone: '0909000001',
      address: 'Trụ sở chính ChickenFun, Quận 1, TP.HCM',
      role: 'admin',
      createdAt: new Date().toISOString()
    }
  },
  {
    password: 'Seller@123',
    user: {
      id: 9002,
      publicId: 'usr_seller_pos_01',
      googleId: 'staff_seller_002',
      email: 'seller@chickenfun.vn',
      name: 'Nguyễn Mai Linh (Thu Ngân POS)',
      avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80',
      points: 0,
      phone: '0909000002',
      address: 'Chi nhánh ChickenFun Landmark 81, Bình Thạnh',
      role: 'seller',
      createdAt: new Date().toISOString()
    }
  },
  {
    password: 'Accountant@123',
    user: {
      id: 9003,
      publicId: 'usr_accountant_01',
      googleId: 'staff_acc_003',
      email: 'accountant@chickenfun.vn',
      name: 'Trần Minh Quang (Kế Toán Trưởng)',
      avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80',
      points: 0,
      phone: '0909000003',
      address: 'Phòng Tài Chính ChickenFun, Quận 1, TP.HCM',
      role: 'accountant',
      createdAt: new Date().toISOString()
    }
  }
];

export const MockStorage = {
  // Users
  getUsers(): User[] {
    const raw = localStorage.getItem(STORAGE_KEYS.USERS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(INITIAL_USERS));
      return INITIAL_USERS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_USERS;
    }
  },

  getCurrentUser(): User | null {
    const raw = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (!raw) {
      if (localStorage.getItem(STORAGE_KEYS.LOGGED_OUT) === '1') {
        return null;
      }
      // Default to User 1 (Nguyễn Văn An) so the user has immediate access to points & login
      const defaultUser = this.getUsers()[0];
      if (defaultUser) {
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(defaultUser));
        return defaultUser;
      }
      return null;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  setCurrentUser(user: User | null): void {
    if (!user) {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    } else {
      localStorage.removeItem(STORAGE_KEYS.LOGGED_OUT);
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
      const normRole = String(user.role || 'customer').toLowerCase();
      if (normRole === 'customer') {
        // Only persist customer profiles in customer mock users list
        const users = this.getUsers();
        const idx = users.findIndex((u) => u.id === user.id);
        if (idx > -1) {
          users[idx] = user;
        } else {
          users.push(user);
        }
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      }
    }
  },

  loginWithGoogle(
    email: string,
    name?: string,
    avatarUrl?: string,
    googleId?: string,
    mode?: 'LOGIN' | 'REGISTER' | 'GENERAL'
  ): User {
    const cleanEmail = email.trim().toLowerCase();
    const isStaffEmail = this.getStaffCredentials().some(
      (s) => s.user.email.toLowerCase() === cleanEmail
    );
    if (isStaffEmail) {
      throw new Error('Tài khoản nội bộ phải đăng nhập bằng email và mật khẩu tại phân hệ tương ứng');
    }
    const users = this.getUsers();
    let found = users.find((u) => u.email.toLowerCase() === cleanEmail);
    const upperMode = (mode || 'GENERAL').toUpperCase();

    if (upperMode === 'REGISTER' && found) {
      throw new Error('Email Google này đã được đăng ký tài khoản trước đó. Vui lòng chuyển sang tab Đăng nhập.');
    }
    if (upperMode === 'LOGIN' && !found && !googleId) {
      throw new Error('Email Google này chưa được đăng ký tài khoản. Vui lòng chuyển sang tab Đăng ký mới.');
    }

    if (!found) {
      const newId = users.length + 1;
      const cleanName = name?.trim() || cleanEmail.split('@')[0];
      const randomSuffix = Math.random().toString(36).substring(2, 6);
      found = {
        id: newId,
        publicId: `usr_${cleanEmail.split('@')[0].replace(/[^a-zA-Z0-9]/g, '')}_${randomSuffix}`,
        googleId: googleId || `google_${Date.now()}`,
        email: cleanEmail,
        name: cleanName,
        avatarUrl:
          avatarUrl ||
          `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(cleanName)}`,
        points: 5000, // Gift 5,000 points on sign up!
        role: 'customer',
        createdAt: new Date().toISOString()
      };
      users.push(found);
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    } else if (name?.trim() || avatarUrl?.trim() || googleId?.trim()) {
      if (name?.trim()) found.name = name.trim();
      if (avatarUrl?.trim()) found.avatarUrl = avatarUrl.trim();
      if (googleId?.trim()) found.googleId = googleId.trim();
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    }
    this.setCurrentUser(found);
    return found;
  },

  logout(): void {
    localStorage.setItem(STORAGE_KEYS.LOGGED_OUT, '1');
    this.setCurrentUser(null);
  },

  loginStaff(email: string, password: string, requiredRole: 'ADMIN' | 'SELLER' | 'ACCOUNTANT'): User {
    const cleanEmail = email.trim().toLowerCase();
    const matched = this.getStaffCredentials().find((s) => s.user.email.toLowerCase() === cleanEmail);
    if (!matched || matched.password !== password) {
      throw new Error('Email hoặc mật khẩu không chính xác');
    }
    const staffRole = matched.user.role.toUpperCase();
    if (staffRole !== requiredRole.toUpperCase()) {
      throw new Error('Tài khoản không có quyền truy cập phân hệ này');
    }
    const authenticatedUser: User = { ...matched.user };
    this.setCurrentUser(authenticatedUser);
    return authenticatedUser;
  },

  getStaffCredentials(): MockStaffCredential[] {
    const raw = localStorage.getItem(STORAGE_KEYS.STAFF_ACCOUNTS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.STAFF_ACCOUNTS, JSON.stringify(MOCK_STAFF_ACCOUNTS));
      return [...MOCK_STAFF_ACCOUNTS];
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...MOCK_STAFF_ACCOUNTS];
    } catch {
      return [...MOCK_STAFF_ACCOUNTS];
    }
  },

  getStaffAccounts(): User[] {
    return this.getStaffCredentials().map((c) => ({ ...c.user }));
  },

  createStaffAccount(payload: {
    email: string;
    name: string;
    password: string;
    phone?: string;
    address?: string;
    role: 'SELLER' | 'ACCOUNTANT' | 'ADMIN';
  }): User {
    const cleanEmail = payload.email.trim().toLowerCase();
    const creds = this.getStaffCredentials();
    if (creds.some((c) => c.user.email.toLowerCase() === cleanEmail)) {
      throw new Error('Email này đã được sử dụng trên hệ thống');
    }
    const normRole = payload.role.trim().toLowerCase() as 'seller' | 'accountant' | 'admin';
    if (normRole !== 'seller' && normRole !== 'accountant' && normRole !== 'admin') {
      throw new Error('Quyền phân hệ không hợp lệ');
    }
    const randomSuffix = Math.random().toString(36).substring(2, 8);
    const newUser: User = {
      id: 9000 + creds.length + 1,
      publicId: `usr_${normRole}_${randomSuffix}`,
      googleId: `staff_${Date.now()}`,
      email: cleanEmail,
      name: payload.name.trim(),
      avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(cleanEmail.split('@')[0])}`,
      points: 0,
      phone: payload.phone?.trim() || undefined,
      address: payload.address?.trim() || undefined,
      role: normRole,
      createdAt: new Date().toISOString()
    };
    const nextCreds = [{ user: newUser, password: payload.password }, ...creds];
    localStorage.setItem(STORAGE_KEYS.STAFF_ACCOUNTS, JSON.stringify(nextCreds));
    return newUser;
  },

  updateStaffRole(publicId: string, role: 'SELLER' | 'ACCOUNTANT' | 'ADMIN'): User {
    const creds = this.getStaffCredentials();
    const idx = creds.findIndex((c) => c.user.publicId === publicId);
    if (idx === -1) {
      throw new Error('Không tìm thấy tài khoản nhân sự');
    }
    const normRole = role.trim().toLowerCase() as 'seller' | 'accountant' | 'admin';
    creds[idx] = {
      ...creds[idx],
      user: { ...creds[idx].user, role: normRole }
    };
    localStorage.setItem(STORAGE_KEYS.STAFF_ACCOUNTS, JSON.stringify(creds));
    return { ...creds[idx].user };
  },

  // Phone OTP Authentication with Anti-Spam (60s cooldown, 5 attempts max, 5 min expiry)
  sendPhoneOtp(phone: string, _name?: string, type?: 'REGISTER' | 'LOGIN' | 'GENERAL'): { success: boolean; cooldownSeconds: number; expiresInSeconds: number; debugOtp: string; message: string } {
    const cleanPhone = phone.replace(/[^0-9+]/g, '').replace(/^\+84/, '0').replace(/^84/, '0');

    // Kiểm tra tính hợp lệ theo mục đích gửi
    const users = this.getUsers();
    const existing = users.find((u) => u.phone && u.phone.replace(/[^0-9]/g, '') === cleanPhone);

    if (type === 'REGISTER' && existing) {
      throw new Error(`Số điện thoại ${cleanPhone} đã được đăng ký tài khoản. Vui lòng chuyển sang tab Đăng nhập.`);
    }
    if (type === 'LOGIN' && !existing) {
      throw new Error(`Số điện thoại ${cleanPhone} chưa được đăng ký. Vui lòng chọn tab Đăng ký để tạo tài khoản mới.`);
    }

    const now = Date.now();
    const key = `chickenfun_otp_${cleanPhone}`;
    const raw = localStorage.getItem(key);
    if (raw) {
      try {
        const session = JSON.parse(raw);
        const elapsed = now - session.lastSentAt;
        if (elapsed < 60000) {
          const remaining = Math.ceil((60000 - elapsed) / 1000);
          throw new Error(`Vui lòng đợi ${remaining} giây trước khi gửi lại mã OTP`);
        }
      } catch (err: any) {
        if (err.message && err.message.includes('Vui lòng')) throw err;
      }
    }

    const randomOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const newSession = {
      phone: cleanPhone,
      otp: randomOtp,
      createdAt: now,
      lastSentAt: now,
      expiresAt: now + 300000,
      attemptsLeft: 5
    };
    localStorage.setItem(key, JSON.stringify(newSession));

    return {
      success: true,
      cooldownSeconds: 60,
      expiresInSeconds: 300,
      debugOtp: randomOtp,
      message: `Mã xác thực OTP gồm 6 chữ số đã được gửi tới số điện thoại ${cleanPhone}`
    };
  },

  verifyPhoneOtp(phone: string, otp: string, name?: string, type?: 'REGISTER' | 'LOGIN' | 'GENERAL'): { success: boolean; user?: User; message?: string } {
    const cleanPhone = phone.replace(/[^0-9+]/g, '').replace(/^\+84/, '0').replace(/^84/, '0');
    const key = `chickenfun_otp_${cleanPhone}`;
    const raw = localStorage.getItem(key);
    if (!raw) {
      return { success: false, message: 'Mã xác thực OTP đã hết hạn hoặc không tồn tại. Vui lòng gửi lại mã mới' };
    }

    const session = JSON.parse(raw);
    const now = Date.now();
    if (now > session.expiresAt) {
      localStorage.removeItem(key);
      return { success: false, message: 'Mã xác thực OTP đã quá hạn sử dụng (5 phút). Vui lòng gửi lại mã mới' };
    }

    if (session.attemptsLeft <= 0) {
      localStorage.removeItem(key);
      return { success: false, message: 'Bạn đã nhập sai mã OTP quá 5 lần. Mã đã bị vô hiệu hóa vì lý do bảo mật, vui lòng gửi lại mã mới' };
    }

    if (session.otp !== otp.trim()) {
      session.attemptsLeft -= 1;
      if (session.attemptsLeft <= 0) {
        localStorage.removeItem(key);
        return { success: false, message: 'Bạn đã nhập sai mã OTP quá 5 lần. Mã đã bị vô hiệu hóa, vui lòng gửi lại mã mới' };
      }
      localStorage.setItem(key, JSON.stringify(session));
      return { success: false, message: `Mã OTP không chính xác. Bạn còn ${session.attemptsLeft} lần thử` };
    }

    // Success! Remove session to prevent replay attack
    localStorage.removeItem(key);

    const isStaffPhone = MOCK_STAFF_ACCOUNTS.some(
      (s) => s.user.phone && s.user.phone.replace(/[^0-9]/g, '') === cleanPhone
    );
    if (isStaffPhone) {
      return {
        success: false,
        message: 'Tài khoản nội bộ phải đăng nhập bằng email và mật khẩu tại phân hệ tương ứng'
      };
    }

    // Look up or register user
    const users = this.getUsers();
    let found = users.find((u) => u.phone && u.phone.replace(/[^0-9]/g, '') === cleanPhone);

    if (type === 'REGISTER' && found) {
      return { success: false, message: `Số điện thoại ${cleanPhone} đã được đăng ký tài khoản. Vui lòng đăng nhập.` };
    }
    if (type === 'LOGIN' && !found) {
      return { success: false, message: `Số điện thoại ${cleanPhone} chưa được đăng ký tài khoản. Vui lòng đăng ký mới.` };
    }

    if (!found) {
      const newId = users.length + 1;
      const cleanName = name?.trim() || `Khách hàng ${cleanPhone.slice(0, 3)}***${cleanPhone.slice(-3)}`;
      const randomSuffix = Math.random().toString(36).substring(2, 6);
      found = {
        id: newId,
        publicId: `usr_p${cleanPhone.slice(-4)}_${randomSuffix}`,
        googleId: `phone_${Date.now()}`,
        phone: cleanPhone,
        email: `${cleanPhone}@phone.chickenfun.vn`,
        name: cleanName,
        avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${cleanPhone}`,
        points: 5000,
        role: 'customer',
        createdAt: new Date().toISOString()
      };
      users.push(found);
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    } else if (name && name.trim()) {
      found.name = name.trim();
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    }

    this.setCurrentUser(found);
    return { success: true, user: found };
  },

  findUserByPhoneOrPublicId(query: string): User | null {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    const users = this.getUsers();
    return (
      users.find(
        (u) =>
          u.publicId.toLowerCase() === q ||
          (u.phone && u.phone.replace(/\s+/g, '') === q.replace(/\s+/g, '')) ||
          u.email.toLowerCase() === q
      ) || null
    );
  },

  updateUserPoints(userPublicId: string, deltaPoints: number): User | null {
    const users = this.getUsers();
    const user = users.find((u) => u.publicId === userPublicId);
    if (user) {
      user.points = Math.max(0, user.points + deltaPoints);
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      const curr = this.getCurrentUser();
      if (curr && curr.publicId === userPublicId) {
        this.setCurrentUser(user);
      }
      return user;
    }
    return null;
  },

  // Vouchers
  getVouchers(): Voucher[] {
    const raw = localStorage.getItem(STORAGE_KEYS.VOUCHERS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.VOUCHERS, JSON.stringify(INITIAL_VOUCHERS));
      return INITIAL_VOUCHERS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_VOUCHERS;
    }
  },

  getVouchersPaged(page = 1, size = 10): PageResponse<Voucher> {
    return paginate(this.getVouchers(), page, size);
  },

  redeemVoucher(voucherCode: string, userPublicId: string): { success: boolean; messageKey: string; voucher?: Voucher } {
    const vouchers = this.getVouchers();
    const voucher = vouchers.find((v) => v.code.toUpperCase() === voucherCode.toUpperCase());
    if (!voucher) {
      return { success: false, messageKey: 'voucher.invalidCode' };
    }

    const currentUser = this.getCurrentUser();
    if (!currentUser || currentUser.publicId !== userPublicId) {
      return { success: false, messageKey: 'points.mustLoginForPoints' };
    }

    if (voucher.pointsCost > 0) {
      if (currentUser.points < voucher.pointsCost) {
        return { success: false, messageKey: 'points.notEnoughPoints' };
      }
      // Deduct points
      this.updateUserPoints(userPublicId, -voucher.pointsCost);
    }

    return { success: true, messageKey: 'voucher.redeemSuccess', voucher };
  },

  // Categories
  getCategories(): Category[] {
    const raw = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(INITIAL_CATEGORIES));
      return INITIAL_CATEGORIES;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_CATEGORIES;
    }
  },

  getCategoriesPaged(page = 1, size = 10): PageResponse<Category> {
    return paginate(this.getCategories(), page, size);
  },

  // Products
  getProducts(): Product[] {
    const raw = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
      return INITIAL_PRODUCTS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_PRODUCTS;
    }
  },

  getProductsPaged(page = 1, size = 10, categoryId?: string): PageResponse<Product> {
    const products = this.getProducts();
    const filtered = categoryId && categoryId !== 'all'
      ? products.filter((p) => p.categoryId === categoryId)
      : products;
    return paginate(filtered, page, size);
  },

  saveProducts(products: Product[]): void {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  },

  updateProduct(updated: Product): Product {
    const products = this.getProducts();
    const index = products.findIndex((p) => p.id === updated.id);
    if (index !== -1) {
      products[index] = updated;
    } else {
      products.push(updated);
    }
    this.saveProducts(products);
    return updated;
  },

  toggleStock(productId: string): Product | null {
    const products = this.getProducts();
    const item = products.find((p) => p.id === productId);
    if (item) {
      item.inStock = !item.inStock;
      this.saveProducts(products);
      return item;
    }
    return null;
  },

  // Orders
  getOrders(): Order[] {
    const raw = localStorage.getItem(STORAGE_KEYS.ORDERS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(INITIAL_ORDERS));
      return INITIAL_ORDERS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_ORDERS;
    }
  },

  getOrdersPaged(page = 1, size = 10): PageResponse<Order> {
    return paginate(this.getOrders(), page, size);
  },

  saveOrders(orders: Order[]): void {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  },

  createOrder(orderData: CreateOrderRequest): Order {
    const orders = this.getOrders();
    const timestamp = Date.now();
    const randomSuffix = Math.floor(100 + Math.random() * 900);
    const paymentSuffix = Math.floor(100000 + Math.random() * 900000);
    const dateFormatted = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const prefix = orderData.orderType === 'DELIVERY' ? 'JB' : 'POS';

    // 100 points = 100 VND -> 5% earned from subtotal
    const calculatedPointsEarned = Math.round(orderData.subtotal * 0.05);

    const items: OrderItem[] = orderData.items.map((item, idx) => ({
      id: `item_${timestamp}_${idx}`,
      productId: item.productPublicId,
      productPublicId: item.productPublicId,
      productName: item.productName,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      customizationNote: item.customizationNote,
      totalPrice: item.totalPrice
    }));

    const newOrder: Order = {
      ...orderData,
      id: `ord_${timestamp}`,
      publicId: `ord_pub_${dateFormatted}_${paymentSuffix}`,
      orderNumber: `${prefix}-${dateFormatted}-${randomSuffix}`,
      paymentCode: `CF${dateFormatted.slice(2)}${paymentSuffix}`,
      status: orderData.status || 'PENDING',
      items,
      pointsEarned: calculatedPointsEarned,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    orders.unshift(newOrder);
    this.saveOrders(orders);

    // Update user points: add earned points, deduct used points
    if (orderData.userPublicId) {
      const netPointsDelta = calculatedPointsEarned - (orderData.pointsUsed || 0);
      this.updateUserPoints(orderData.userPublicId, netPointsDelta);
    }

    return newOrder;
  },

  updateOrderStatus(orderId: string, status: Order['status']): Order | null {
    const orders = this.getOrders();
    const order = orders.find((o) => o.id === orderId || o.publicId === orderId);
    if (order) {
      order.status = status;
      order.updatedAt = new Date().toISOString();
      this.saveOrders(orders);
      return order;
    }
    return null;
  },

  getOrderById(orderId: string): Order | null {
    return this.getOrders().find((o) => o.id === orderId || o.publicId === orderId) || null;
  },

  markOrderPaid(orderId: string): Order | null {
    return this.reconcilePaymentStatus(orderId, 'PAID');
  },

  reconcilePaymentStatus(orderId: string, paymentStatus: Order['paymentStatus']): Order | null {
    const orders = this.getOrders();
    const order = orders.find((o) => o.id === orderId || o.publicId === orderId);
    if (order) {
      order.paymentStatus = paymentStatus;
      order.paidAt = paymentStatus === 'PAID' ? (order.paidAt || new Date().toISOString()) : undefined;
      order.updatedAt = new Date().toISOString();
      this.saveOrders(orders);
      return order;
    }
    return null;
  },

  // Delivery Addresses (Sổ địa chỉ giao hàng)
  getAddresses(userPublicId?: string): DeliveryAddress[] {
    const raw = localStorage.getItem(STORAGE_KEYS.ADDRESSES);
    let list: DeliveryAddress[] = [];
    if (!raw) {
      list = INITIAL_ADDRESSES;
      localStorage.setItem(STORAGE_KEYS.ADDRESSES, JSON.stringify(list));
    } else {
      try {
        list = JSON.parse(raw);
      } catch {
        list = INITIAL_ADDRESSES;
      }
    }
    if (userPublicId) {
      return list.filter((a) => a.userPublicId === userPublicId);
    }
    return list;
  },

  saveAddresses(addresses: DeliveryAddress[]): void {
    localStorage.setItem(STORAGE_KEYS.ADDRESSES, JSON.stringify(addresses));
  },

  addAddress(addressData: Omit<DeliveryAddress, 'id' | 'publicId' | 'createdAt'>): DeliveryAddress {
    const addresses = this.getAddresses();
    const newId = addresses.length > 0 ? Math.max(...addresses.map((a) => a.id)) + 1 : 1;
    const randSuffix = Math.random().toString(36).substring(2, 6);
    const labelKey = addressData.label.toLowerCase();

    // If marked default, unset default on other addresses of this user
    if (addressData.isDefault) {
      addresses.forEach((a) => {
        if (a.userPublicId === addressData.userPublicId) {
          a.isDefault = false;
        }
      });
    }

    const newAddress: DeliveryAddress = {
      ...addressData,
      id: newId,
      publicId: `addr_${labelKey}_${randSuffix}`,
      createdAt: new Date().toISOString()
    };

    addresses.push(newAddress);
    this.saveAddresses(addresses);
    return newAddress;
  },

  updateAddress(id: number, data: Partial<DeliveryAddress>): DeliveryAddress | null {
    const addresses = this.getAddresses();
    const idx = addresses.findIndex((a) => a.id === id);
    if (idx > -1) {
      if (data.isDefault) {
        addresses.forEach((a) => {
          if (a.userPublicId === addresses[idx].userPublicId) {
            a.isDefault = false;
          }
        });
      }
      addresses[idx] = { ...addresses[idx], ...data };
      this.saveAddresses(addresses);
      return addresses[idx];
    }
    return null;
  },

  deleteAddress(id: number): boolean {
    const addresses = this.getAddresses();
    const filtered = addresses.filter((a) => a.id !== id);
    if (filtered.length !== addresses.length) {
      this.saveAddresses(filtered);
      return true;
    }
    return false;
  },

  setDefaultAddress(id: number, userPublicId: string): void {
    const addresses = this.getAddresses();
    addresses.forEach((a) => {
      if (a.userPublicId === userPublicId) {
        a.isDefault = a.id === id;
      }
    });
    this.saveAddresses(addresses);
  },

  resetDefaults(): void {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(INITIAL_USERS));
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(INITIAL_USERS[0]));
    localStorage.setItem(STORAGE_KEYS.VOUCHERS, JSON.stringify(INITIAL_VOUCHERS));
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(INITIAL_CATEGORIES));
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(INITIAL_ORDERS));
    localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(INITIAL_EXPENSES));
  },

  getExpenses(): Expense[] {
    const raw = localStorage.getItem(STORAGE_KEYS.EXPENSES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(INITIAL_EXPENSES));
      return INITIAL_EXPENSES;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_EXPENSES;
    }
  },

  createExpense(data: CreateExpenseRequest): Expense {
    const list = this.getExpenses();
    const created: Expense = {
      ...data,
      id: `exp_${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    list.unshift(created);
    localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(list));
    return created;
  },

  deleteExpense(id: string): void {
    const filtered = this.getExpenses().filter((e) => e.id !== id);
    localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(filtered));
  }
};
