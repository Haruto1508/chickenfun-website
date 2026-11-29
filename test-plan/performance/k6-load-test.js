import http from 'k6/http';
import { check, sleep } from 'k6';

/**
 * ==============================================================================
 * 🍗 CHICKENFUN - K6 LOAD & STRESS TESTING SCRIPT (GRAFANA K6)
 * ==============================================================================
 * Kịch bản kiểm thử tải chuyên nghiệp mô phỏng người dùng mua hàng:
 * 1. Giai đoạn 1: Khởi động (Ramp-up) từ 0 -> 50 VUs trong 30s.
 * 2. Giai đoạn 2: Tải ổn định (Steady State) ở 100 VUs trong 1 phút.
 * 3. Giai đoạn 3: Tải đỉnh (Spike) tăng vọt lên 250 VUs trong 20s.
 * 4. Giai đoạn 4: Hạ nhiệt (Ramp-down) về 0 VUs trong 20s.
 *
 * 🎯 Tiêu chuẩn SLA (Thresholds):
 * - 95% requests phải phản hồi dưới 200ms (p95 < 200ms)
 * - Tỷ lệ lỗi (error rate) phải dưới 1% (http_req_failed < 0.01)
 * ==============================================================================
 */

export const options = {
  stages: [
    { duration: '30s', target: 50 },  // Tăng dần lên 50 users
    { duration: '1m',  target: 100 }, // Giữ ổn định 100 users
    { duration: '20s', target: 250 }, // Tải đỉnh flash sale 250 users
    { duration: '20s', target: 0 },   // Hạ nhiệt kết thúc
  ],
  thresholds: {
    http_req_duration: ['p(95)<200', 'p(99)<500'], // 95% reqs < 200ms, 99% < 500ms
    http_req_failed: ['rate<0.01'],                 // Tỉ lệ lỗi < 1%
  },
};

const BASE_URL = __ENV.API_GATEWAY_URL || 'http://localhost:8080';

export default function () {
  const headers = {
    'Content-Type': 'application/json',
    'X-User-Role': 'CUSTOMER',
    'Authorization': 'Bearer CUSTOMER',
  };

  // 1. Khách hàng lướt xem thực đơn (Read Heavy)
  const menuRes = http.get(`${BASE_URL}/api/v1/products/paged?page=0&size=10`, { headers });
  check(menuRes, {
    'Menu status is 200': (r) => r.status === 200,
    'Menu response has content': (r) => r.json().data && r.json().data.content !== undefined,
  });

  sleep(1); // Thời gian suy nghĩ của người dùng (Think time)

  // 2. Khách hàng kiểm tra voucher khuyến mãi
  const voucherRes = http.get(`${BASE_URL}/api/v1/vouchers/paged?page=0&size=6`, { headers });
  check(voucherRes, {
    'Voucher status is 200': (r) => r.status === 200,
  });

  sleep(1);

  // 3. Khách hàng đặt hàng (Write Heavy & Transactional)
  const orderPayload = JSON.stringify({
    orderType: 'DELIVERY',
    userPublicId: 'usr_perf_test',
    customerName: 'Tester User',
    customerPhone: '0912345678',
    deliveryAddress: '720A Dien Bien Phu, Binh Thanh, HCM',
    subtotal: 72000,
    deliveryFee: 15000,
    totalAmount: 87000,
    items: [
      {
        productPublicId: 'prod_chk_1pc',
        quantity: 2,
        unitPrice: 36000,
        totalPrice: 72000,
        productName: { vi: '1 Miếng Gà Rán Giòn Cay' },
      },
    ],
  });

  const orderRes = http.post(`${BASE_URL}/api/v1/orders`, orderPayload, { headers });
  check(orderRes, {
    'Order created 201': (r) => r.status === 201,
    'Order has orderNumber': (r) => r.json().data && r.json().data.orderNumber !== undefined,
  });

  sleep(2);
}
