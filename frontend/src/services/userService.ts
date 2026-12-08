import { User } from '../types';
import { isMockEnabled, API_BASE_URL, getAuthHeaders } from './config';
import { MockStorage } from '../mock/mockStorage';

export const userService = {
  async loginWithGoogle(email: string, name?: string, avatarUrl?: string, googleId?: string): Promise<User> {
    if (isMockEnabled()) {
      return Promise.resolve(MockStorage.loginWithGoogle(email, name, avatarUrl));
    }
    try {
      const res = await fetch(`${API_BASE_URL}/users/auth/google`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ email, name, avatarUrl, googleId })
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.message || `HTTP error! status: ${res.status}`);
      }
      const json = await res.json();
      const user: User = json.data !== undefined ? json.data : json;
      MockStorage.setCurrentUser(user);
      return user;
    } catch (err) {
      console.warn('API error, falling back to mock Google login:', err);
      return MockStorage.loginWithGoogle(email, name, avatarUrl);
    }
  },

  async loginStaff(
    email: string,
    password: string,
    requiredRole: 'ADMIN' | 'SELLER' | 'ACCOUNTANT'
  ): Promise<User> {
    if (isMockEnabled()) {
      return Promise.resolve(MockStorage.loginStaff(email, password, requiredRole));
    }
    let res: Response;
    try {
      res = await fetch(`${API_BASE_URL}/users/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, requiredRole })
      });
    } catch (networkErr) {
      console.warn('Network error during staff login, falling back to mock staff auth:', networkErr);
      return MockStorage.loginStaff(email, password, requiredRole);
    }

    if (!res.ok) {
      const errorData = await res.json().catch(() => null);
      throw new Error(errorData?.message || `HTTP error! status: ${res.status}`);
    }

    const json = await res.json();
    const rawUser: User = json.data !== undefined ? json.data : json;
    const normalizedUser: User = {
      ...rawUser,
      role: String(rawUser.role || 'customer').toLowerCase() as User['role']
    };
    MockStorage.setCurrentUser(normalizedUser);
    return normalizedUser;
  },

  async sendPhoneOtp(
    phone: string,
    name?: string,
    type?: 'REGISTER' | 'LOGIN' | 'GENERAL'
  ): Promise<{ success: boolean; cooldownSeconds: number; expiresInSeconds?: number; debugOtp?: string; message: string }> {
    if (isMockEnabled()) {
      try {
        const res = MockStorage.sendPhoneOtp(phone, name, type);
        return Promise.resolve(res);
      } catch (err: any) {
        return Promise.reject(new Error(err.message || 'Không thể gửi mã OTP'));
      }
    }
    try {
      const res = await fetch(`${API_BASE_URL}/users/auth/otp/send`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ phone, name, type })
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.message || `Lỗi gửi OTP (${res.status})`);
      }
      const json = await res.json();
      return json.data !== undefined ? json.data : json;
    } catch (err: any) {
      console.warn('API error sending OTP, falling back to mock OTP:', err);
      try {
        return MockStorage.sendPhoneOtp(phone, name, type);
      } catch (mockErr: any) {
        throw new Error(mockErr.message || err.message || 'Không thể gửi mã OTP');
      }
    }
  },

  async verifyPhoneOtp(
    phone: string,
    otp: string,
    name?: string,
    type?: 'REGISTER' | 'LOGIN' | 'GENERAL'
  ): Promise<{ success: boolean; user?: User; message?: string }> {
    if (isMockEnabled()) {
      return Promise.resolve(MockStorage.verifyPhoneOtp(phone, otp, name, type));
    }
    try {
      const res = await fetch(`${API_BASE_URL}/users/auth/otp/verify`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ phone, otp, name, type })
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.message || `Xác thực OTP thất bại (${res.status})`);
      }
      const json = await res.json();
      const user: User = json.data !== undefined ? json.data : json;
      MockStorage.setCurrentUser(user);
      return { success: true, user };
    } catch (err: any) {
      console.warn('API error verifying OTP, checking mock OTP:', err);
      const mockRes = MockStorage.verifyPhoneOtp(phone, otp, name, type);
      if (mockRes.success) {
        return mockRes;
      }
      throw new Error(err.message || mockRes.message || 'Xác thực OTP thất bại');
    }
  },

  async getUserByPublicId(publicId: string): Promise<User | null> {
    if (isMockEnabled()) {
      const users = MockStorage.getUsers();
      return Promise.resolve(users.find((u) => u.publicId === publicId) || null);
    }
    try {
      const res = await fetch(`${API_BASE_URL}/users/${publicId}`, {
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const json = await res.json();
      return json.data !== undefined ? json.data : json;
    } catch (err) {
      console.warn('API error, falling back to mock lookup:', err);
      const users = MockStorage.getUsers();
      return users.find((u) => u.publicId === publicId) || null;
    }
  },

  async updatePoints(publicId: string, pointsDelta: number, reason?: string): Promise<User | null> {
    if (isMockEnabled()) {
      return Promise.resolve(MockStorage.updateUserPoints(publicId, pointsDelta));
    }
    try {
      const res = await fetch(`${API_BASE_URL}/users/${publicId}/points`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ pointsDelta, reason })
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.message || `HTTP error! status: ${res.status}`);
      }
      const json = await res.json();
      return json.data !== undefined ? json.data : json;
    } catch (err) {
      console.warn('API error, updating mock user points:', err);
      return MockStorage.updateUserPoints(publicId, pointsDelta);
    }
  },

  async updateProfile(publicId: string, data: Partial<User>): Promise<User | null> {
    if (isMockEnabled()) {
      const user = MockStorage.getCurrentUser();
      if (user && user.publicId === publicId) {
        const updated = { ...user, ...data };
        MockStorage.setCurrentUser(updated);
        return Promise.resolve(updated);
      }
      return Promise.resolve(user);
    }
    try {
      const res = await fetch(`${API_BASE_URL}/users/${publicId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.message || `HTTP error! status: ${res.status}`);
      }
      const json = await res.json();
      const updated = json.data !== undefined ? json.data : json;
      MockStorage.setCurrentUser(updated);
      return updated;
    } catch (err) {
      console.warn('API error, updating mock profile:', err);
      const user = MockStorage.getCurrentUser();
      return user ? { ...user, ...data } : null;
    }
  },

  async searchUsers(query: string): Promise<User[]> {
    if (isMockEnabled()) {
      const q = query.trim().toLowerCase();
      const users = MockStorage.getUsers();
      if (!q) return Promise.resolve(users);
      return Promise.resolve(
        users.filter(
          (u) =>
            u.publicId.toLowerCase().includes(q) ||
            u.name.toLowerCase().includes(q) ||
            (u.phone && u.phone.includes(q))
        )
      );
    }
    try {
      const res = await fetch(`${API_BASE_URL}/users/search?q=${encodeURIComponent(query)}`, {
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const json = await res.json();
      return json.data !== undefined ? json.data : json;
    } catch (err) {
      console.warn('API error, searching mock users:', err);
      const q = query.trim().toLowerCase();
      return MockStorage.getUsers().filter(
        (u) =>
          u.publicId.toLowerCase().includes(q) ||
          u.name.toLowerCase().includes(q) ||
          (u.phone && u.phone.includes(q))
      );
    }
  }
};
