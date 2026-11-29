import { Category, Product, PageResponse } from '../types';
import { isMockEnabled, API_BASE_URL, getAuthHeaders } from './config';
import { MockStorage } from '../mock/mockStorage';

export const productService = {
  async getCategories(): Promise<Category[]> {
    if (isMockEnabled()) {
      return Promise.resolve(MockStorage.getCategories());
    }
    try {
      const res = await fetch(`${API_BASE_URL}/categories`, {
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const json = await res.json();
      return json.data !== undefined ? json.data : json;
    } catch (err) {
      console.warn('API error, falling back to mock categories:', err);
      return MockStorage.getCategories();
    }
  },

  async getProducts(): Promise<Product[]> {
    if (isMockEnabled()) {
      return Promise.resolve(MockStorage.getProducts());
    }
    try {
      const res = await fetch(`${API_BASE_URL}/products`, {
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const json = await res.json();
      return json.data !== undefined ? json.data : json;
    } catch (err) {
      console.warn('API error, falling back to mock products:', err);
      return MockStorage.getProducts();
    }
  },

  async getProductsPaged(page = 1, size = 10, categoryId?: string): Promise<PageResponse<Product>> {
    if (isMockEnabled()) {
      return Promise.resolve(MockStorage.getProductsPaged(page, size, categoryId));
    }
    try {
      const catParam = categoryId && categoryId !== 'all' ? `&categoryId=${encodeURIComponent(categoryId)}` : '';
      const res = await fetch(`${API_BASE_URL}/products/paged?page=${page - 1}&size=${size}${catParam}`, {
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
      console.warn('API error, falling back to mock paged products:', err);
      return MockStorage.getProductsPaged(page, size, categoryId);
    }
  },

  async updateProduct(product: Product): Promise<Product> {
    if (isMockEnabled()) {
      return Promise.resolve(MockStorage.updateProduct(product));
    }
    try {
      const res = await fetch(`${API_BASE_URL}/products/${product.id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(product)
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.message || `HTTP error! status: ${res.status}`);
      }
      const json = await res.json();
      return json.data !== undefined ? json.data : json;
    } catch (err) {
      console.warn('API error, updating mock storage:', err);
      return MockStorage.updateProduct(product);
    }
  },

  async toggleStock(productId: string): Promise<Product | null> {
    if (isMockEnabled()) {
      return Promise.resolve(MockStorage.toggleStock(productId));
    }
    try {
      const res = await fetch(`${API_BASE_URL}/products/${productId}/stock`, {
        method: 'PATCH',
        headers: getAuthHeaders()
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.message || `HTTP error! status: ${res.status}`);
      }
      const json = await res.json();
      return json.data !== undefined ? json.data : json;
    } catch (err) {
      console.warn('API error, toggling mock stock:', err);
      return MockStorage.toggleStock(productId);
    }
  },

  async uploadImage(file: File, folder = 'products'): Promise<string> {
    if (isMockEnabled()) {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve(reader.result as string);
        };
        reader.readAsDataURL(file);
      });
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    const headers: Record<string, string> = {};
    try {
      const role = localStorage.getItem('chickenfun_role')?.toUpperCase() || 'ADMIN';
      headers['X-User-Role'] = role;
      headers['Authorization'] = `Bearer ${role}`;
    } catch {
      headers['X-User-Role'] = 'ADMIN';
    }

    const res = await fetch(`${API_BASE_URL}/uploads`, {
      method: 'POST',
      headers,
      body: formData
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => null);
      throw new Error(errorData?.message || `Upload ảnh thất bại (HTTP ${res.status})`);
    }

    const data = await res.json();
    return data.url;
  }
};
