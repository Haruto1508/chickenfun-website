import { Order, OrderStatus, PageResponse, CreateOrderRequest, SepayConfig } from '../types';
import { isMockEnabled, API_BASE_URL, getAuthHeaders } from './config';
import { MockStorage } from '../mock/mockStorage';

const DEFAULT_MOCK_SEPAY_CONFIG: SepayConfig = {
  bankCode: 'MBBank',
  accountNumber: 'VQRQALYXL6596',
  accountName: 'NGUYEN HOANG THAI VINH',
  enabled: true,
  qrBaseUrl: 'https://qr.sepay.vn/img'
};

export const buildSepayQrUrl = (
  config: SepayConfig,
  amount: number,
  paymentCode: string
): string => {
  const baseUrl = config.qrBaseUrl || 'https://qr.sepay.vn/img';
  const params = new URLSearchParams({
    acc: config.accountNumber,
    bank: config.bankCode,
    amount: String(Math.max(0, Math.round(amount))),
    des: paymentCode,
    template: 'compact'
  });
  return `${baseUrl}?${params.toString()}`;
};

export const orderService = {
  async getSepayConfig(): Promise<SepayConfig> {
    if (isMockEnabled()) {
      return Promise.resolve(DEFAULT_MOCK_SEPAY_CONFIG);
    }
    try {
      const res = await fetch(`${API_BASE_URL}/payments/sepay/config`, {
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const json = await res.json();
      return json.data !== undefined ? json.data : json;
    } catch (err) {
      console.warn('API error, falling back to default SePay config:', err);
      return DEFAULT_MOCK_SEPAY_CONFIG;
    }
  },

  async getOrderById(orderId: string): Promise<Order | null> {
    if (isMockEnabled()) {
      return Promise.resolve(MockStorage.getOrderById(orderId));
    }
    try {
      const res = await fetch(`${API_BASE_URL}/orders/${encodeURIComponent(orderId)}`, {
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const json = await res.json();
      return json.data !== undefined ? json.data : json;
    } catch (err) {
      console.warn('API error, getting mock order by id:', err);
      return MockStorage.getOrderById(orderId);
    }
  },

  async getOrders(): Promise<Order[]> {
    if (isMockEnabled()) {
      return Promise.resolve(MockStorage.getOrders());
    }
    try {
      const res = await fetch(`${API_BASE_URL}/orders`, {
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const json = await res.json();
      return json.data !== undefined ? json.data : json;
    } catch (err) {
      console.warn('API error, falling back to mock orders:', err);
      return MockStorage.getOrders();
    }
  },

  async getOrdersPaged(page = 1, size = 10): Promise<PageResponse<Order>> {
    if (isMockEnabled()) {
      return Promise.resolve(MockStorage.getOrdersPaged(page, size));
    }
    try {
      const res = await fetch(`${API_BASE_URL}/orders/paged?page=${page - 1}&size=${size}`, {
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const json = await res.json();
      const data = json.data !== undefined ? json.data : json;
      return {
        status: data.status ?? json.status ?? res.status ?? 200,
        message: data.message ?? json.message ?? 'Success',
        content: data.content || [],
        page: data.pageNumber ?? ((data.page ?? data.number ?? 0) + 1),
        size: data.size || size,
        totalElements: data.totalElements ?? 0,
        totalPages: data.totalPages ?? 1,
        first: data.first ?? true,
        last: data.last ?? true
      };
    } catch (err) {
      console.warn('API error, falling back to mock paged orders:', err);
      return MockStorage.getOrdersPaged(page, size);
    }
  },

  async createOrder(orderData: CreateOrderRequest): Promise<Order> {
    if (isMockEnabled()) {
      return Promise.resolve(MockStorage.createOrder(orderData));
    }
    try {
      const res = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(orderData)
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.message || `HTTP error! status: ${res.status}`);
      }
      const json = await res.json();
      return json.data !== undefined ? json.data : json;
    } catch (err) {
      console.warn('API error, creating mock order:', err);
      return MockStorage.createOrder(orderData);
    }
  },

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order | null> {
    if (isMockEnabled()) {
      return Promise.resolve(MockStorage.updateOrderStatus(orderId, status));
    }
    try {
      const res = await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status })
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.message || `HTTP error! status: ${res.status}`);
      }
      const json = await res.json();
      return json.data !== undefined ? json.data : json;
    } catch (err) {
      console.warn('API error, updating mock order status:', err);
      return MockStorage.updateOrderStatus(orderId, status);
    }
  }
};
