import httpClient, { clearTokens, getRefreshToken, saveTokens } from '../httpClient';
import { API_ENDPOINTS } from '../endpoints';

/**
 * Normalize Student / Employee ID (trimmed & uppercased per backend spec)
 */
export function normalizeMemberId(rawId = '') {
  return String(rawId).trim().toUpperCase();
}

export const authApi = {
  async register({ full_name, employee_student_id, password, phone = '' }) {
    const payload = {
      full_name: String(full_name || '').trim(),
      employee_student_id: normalizeMemberId(employee_student_id),
      password,
    };
    if (String(phone || '').trim()) {
      payload.phone = String(phone).trim();
    }
    const { data } = await httpClient.post(API_ENDPOINTS.AUTH.REGISTER, payload);
    return data; // { message, user }
  },

  async login({ employee_student_id, password }) {
    const payload = {
      employee_student_id: normalizeMemberId(employee_student_id),
      password,
    };
    const { data } = await httpClient.post(API_ENDPOINTS.AUTH.LOGIN, payload);
    saveTokens({ access: data?.access, refresh: data?.refresh });
    return data; // { message, access, refresh, user }
  },

  async getMe() {
    const { data } = await httpClient.get(API_ENDPOINTS.AUTH.ME);
    return data; // UserProfile
  },

  async updateMe({ full_name, phone }) {
    const payload = {};
    if (full_name !== undefined) payload.full_name = String(full_name).trim();
    if (phone !== undefined) payload.phone = String(phone).trim();
    const { data } = await httpClient.patch(API_ENDPOINTS.AUTH.ME, payload);
    return data; // { message, user }
  },

  async changePassword({ old_password, new_password }) {
    const { data } = await httpClient.post(API_ENDPOINTS.AUTH.CHANGE_PASSWORD, {
      old_password,
      new_password,
    });
    // Password change blacklists all outstanding refresh tokens -> clear local tokens
    clearTokens();
    return data; // { message }
  },

  async refreshToken() {
    const refresh = getRefreshToken();
    if (!refresh) throw new Error('No refresh token available.');
    const { data } = await httpClient.post(API_ENDPOINTS.AUTH.REFRESH, { refresh });
    saveTokens({ access: data?.access, refresh: data?.refresh });
    return data;
  },

  async logout() {
    const refresh = getRefreshToken();
    try {
      if (refresh) {
        await httpClient.post(API_ENDPOINTS.AUTH.LOGOUT, { refresh });
      }
    } finally {
      clearTokens();
    }
  },
};
