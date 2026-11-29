import { Voucher, PageResponse } from '../types';
import { isMockEnabled, API_BASE_URL, getAuthHeaders } from './config';
import { MockStorage } from '../mock/mockStorage';

export const voucherService = {
  async getActiveVouchers(): Promise<Voucher[]> {
    if (isMockEnabled()) {
      return Promise.resolve(MockStorage.getVouchers());
    }
    try {
      const res = await fetch(`${API_BASE_URL}/vouchers`, {
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const json = await res.json();
      return json.data !== undefined ? json.data : json;
    } catch (err) {
      console.warn('API error, falling back to mock vouchers:', err);
      return MockStorage.getVouchers();
    }
  },

  async getActiveVouchersPaged(page = 1, size = 10): Promise<PageResponse<Voucher>> {
    if (isMockEnabled()) {
      return Promise.resolve(MockStorage.getVouchersPaged(page, size));
    }
    try {
      const res = await fetch(`${API_BASE_URL}/vouchers/paged?page=${page - 1}&size=${size}`, {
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
      console.warn('API error, falling back to mock paged vouchers:', err);
      return MockStorage.getVouchersPaged(page, size);
    }
  },

  async getAllVouchersPaged(page = 1, size = 10): Promise<PageResponse<Voucher>> {
    if (isMockEnabled()) {
      return Promise.resolve(MockStorage.getVouchersPaged(page, size));
    }
    try {
      const res = await fetch(`${API_BASE_URL}/vouchers/all/paged?page=${page - 1}&size=${size}`, {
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
      console.warn('API error, falling back to mock paged all vouchers:', err);
      return MockStorage.getVouchersPaged(page, size);
    }
  },

  async validateVoucher(
    code: string,
    subtotal: number,
    userPublicId?: string
  ): Promise<{ valid: boolean; message: string; discountAmount: number; voucher?: Voucher }> {
    if (isMockEnabled()) {
      const vouchers = MockStorage.getVouchers();
      const v = vouchers.find((item) => item.code.toUpperCase() === code.trim().toUpperCase());
      if (!v) {
        return Promise.resolve({ valid: false, message: 'Mã voucher không tồn tại', discountAmount: 0 });
      }
      if (subtotal < v.minOrderAmount) {
        return Promise.resolve({
          valid: false,
          message: `Đơn tối thiểu ${v.minOrderAmount.toLocaleString()}đ để dùng voucher này`,
          discountAmount: 0
        });
      }
      let disc = 0;
      if (v.discountType === 'PERCENT') {
        const raw = Math.round((subtotal * v.discountValue) / 100);
        disc = v.maxDiscount ? Math.min(raw, v.maxDiscount) : raw;
      } else {
        disc = Math.min(subtotal, v.discountValue);
      }
      return Promise.resolve({ valid: true, message: 'Áp dụng mã thành công!', discountAmount: disc, voucher: v });
    }
    try {
      const res = await fetch(`${API_BASE_URL}/vouchers/validate`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ code, subtotal, userPublicId })
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        return {
          valid: false,
          message: errorData?.message || 'Không thể kiểm tra mã giảm giá',
          discountAmount: 0
        };
      }
      const json = await res.json();
      return json.data !== undefined ? json.data : json;
    } catch (err) {
      console.warn('API error, validating mock voucher:', err);
      return this.validateVoucher(code, subtotal, userPublicId);
    }
  },

  async redeemVoucher(
    code: string,
    userPublicId: string
  ): Promise<{ success: boolean; message: string; voucher?: Voucher }> {
    if (isMockEnabled()) {
      const res = MockStorage.redeemVoucher(code, userPublicId);
      return Promise.resolve({
        success: res.success,
        message: res.messageKey,
        voucher: res.voucher
      });
    }
    try {
      const res = await fetch(`${API_BASE_URL}/vouchers/${encodeURIComponent(code)}/redeem`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ userPublicId })
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        return {
          success: false,
          message: errorData?.message || 'Đổi voucher thất bại'
        };
      }
      const json = await res.json();
      return json.data !== undefined ? json.data : json;
    } catch (err) {
      console.warn('API error, redeeming mock voucher:', err);
      const res = MockStorage.redeemVoucher(code, userPublicId);
      return { success: res.success, message: res.messageKey, voucher: res.voucher };
    }
  }
};
