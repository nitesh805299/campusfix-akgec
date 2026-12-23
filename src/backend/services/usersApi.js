import httpClient from '../httpClient';
import { API_ENDPOINTS } from '../endpoints';

export const usersApi = {
  async listUsers(params = {}) {
    const { data } = await httpClient.get(API_ENDPOINTS.USERS.LIST, { params });
    return Array.isArray(data) ? data : data?.results || [];
  },

  async getUser(id) {
    const { data } = await httpClient.get(API_ENDPOINTS.USERS.DETAIL(id));
    return data;
  },

  async updateUser(id, { full_name, phone }) {
    const { data } = await httpClient.patch(API_ENDPOINTS.USERS.UPDATE(id), {
      ...(full_name !== undefined ? { full_name } : {}),
      ...(phone !== undefined ? { phone } : {}),
    });
    return data;
  },

  async updateUserRole(id, user_type) {
    const { data } = await httpClient.patch(API_ENDPOINTS.USERS.ROLE(id), { user_type });
    return data; // { message, user }
  },

  async updateUserStatus(id, is_active) {
    const { data } = await httpClient.patch(API_ENDPOINTS.USERS.STATUS(id), { is_active });
    return data; // { message, user }
  },
};
