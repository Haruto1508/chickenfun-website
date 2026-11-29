import { DeliveryAddress } from '../types';
import { isMockEnabled, API_BASE_URL, getAuthHeaders } from './config';
import { MockStorage } from '../mock/mockStorage';

export const addressService = {
  async getAddresses(userPublicId?: string): Promise<DeliveryAddress[]> {
    if (isMockEnabled() || !userPublicId) {
      return Promise.resolve(MockStorage.getAddresses(userPublicId));
    }
    try {
      const res = await fetch(`${API_BASE_URL}/addresses?userPublicId=${encodeURIComponent(userPublicId)}`, {
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const json = await res.json();
      const data = json.data !== undefined ? json.data : json;
      return Array.isArray(data) ? data : [];
    } catch (err) {
      console.warn('API error, falling back to mock addresses:', err);
      return MockStorage.getAddresses(userPublicId);
    }
  },

  async createAddress(
    addressData: Omit<DeliveryAddress, 'id' | 'publicId' | 'createdAt'>
  ): Promise<DeliveryAddress> {
    if (isMockEnabled()) {
      return Promise.resolve(MockStorage.addAddress(addressData));
    }
    try {
      const res = await fetch(`${API_BASE_URL}/addresses`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(addressData)
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.message || `HTTP error! status: ${res.status}`);
      }
      const json = await res.json();
      return json.data !== undefined ? json.data : json;
    } catch (err) {
      console.warn('API error, adding mock address:', err);
      return MockStorage.addAddress(addressData);
    }
  },

  async setDefaultAddress(id: number, userPublicId: string): Promise<void> {
    if (isMockEnabled()) {
      MockStorage.setDefaultAddress(id, userPublicId);
      return Promise.resolve();
    }
    try {
      const res = await fetch(`${API_BASE_URL}/addresses/${id}/default?userPublicId=${encodeURIComponent(userPublicId)}`, {
        method: 'PUT',
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    } catch (err) {
      console.warn('API error, setting default mock address:', err);
      MockStorage.setDefaultAddress(id, userPublicId);
    }
  },

  async deleteAddress(id: number): Promise<void> {
    if (isMockEnabled()) {
      MockStorage.deleteAddress(id);
      return Promise.resolve();
    }
    try {
      const res = await fetch(`${API_BASE_URL}/addresses/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    } catch (err) {
      console.warn('API error, deleting mock address:', err);
      MockStorage.deleteAddress(id);
    }
  }
};
