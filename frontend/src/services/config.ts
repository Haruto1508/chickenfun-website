// ==============================================================================
// Frontend Configuration Service - Pure ENV injection without value fallbacks
// ==============================================================================

import { resolveHeaderRoleFromUser } from '../utils/rbac';

export const VITE_USE_MOCK_ENV: string = import.meta.env.VITE_USE_MOCK;
export const API_BASE_URL: string = import.meta.env.VITE_API_URL;
export const GOOGLE_CLIENT_ID: string = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

/**
 * Determines whether mock data mode is active.
 * Controlled directly by VITE_USE_MOCK in .env (true | false).
 * If the user edits .env, it synchronizes immediately.
 */
export const isMockEnabled = (): boolean => {
  const lastEnv = localStorage.getItem('chickenfun_last_env_mock');
  if (lastEnv !== VITE_USE_MOCK_ENV) {
    // .env has changed, synchronize localStorage override with new env value
    localStorage.setItem('chickenfun_last_env_mock', VITE_USE_MOCK_ENV);
    localStorage.setItem('chickenfun_use_mock', VITE_USE_MOCK_ENV);
    return VITE_USE_MOCK_ENV === 'true';
  }

  const override = localStorage.getItem('chickenfun_use_mock');
  if (override !== null) {
    return override === 'true';
  }

  return VITE_USE_MOCK_ENV === 'true';
};

/**
 * Sets mock enabled flag for testing runtime toggling in UI.
 */
export const setMockEnabled = (enabled: boolean): void => {
  localStorage.setItem('chickenfun_use_mock', String(enabled));
};

/**
 * Constructs standard headers including role-based authorization headers
 * matching the backend's RoleHeaderAuthenticationFilter.
 */
export const getAuthHeaders = (extraHeaders?: Record<string, string>): Record<string, string> => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...extraHeaders
  };

  try {
    const userStr = localStorage.getItem('chickenfun_current_user');
    let parsedUser: { role?: string | null } | null = null;
    if (userStr) {
      parsedUser = JSON.parse(userStr);
    }
    const role = resolveHeaderRoleFromUser(parsedUser);
    headers['X-User-Role'] = role;
    headers['Authorization'] = `Bearer ${role}`;
  } catch {
    headers['X-User-Role'] = 'CUSTOMER';
    headers['Authorization'] = 'Bearer CUSTOMER';
  }

  return headers;
};
