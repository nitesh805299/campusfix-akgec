import httpClient from '../httpClient';
import { API_ENDPOINTS } from '../endpoints';

export const notificationsApi = {
  async listNotifications(params = {}) {
    const { data } = await httpClient.get(API_ENDPOINTS.NOTIFICATIONS.LIST, { params });
    return data; // { count, next, previous, results }
  },

  async getUnreadCount() {
    const { data } = await httpClient.get(API_ENDPOINTS.NOTIFICATIONS.UNREAD_COUNT);
    return data?.unread_count ?? 0;
  },

  async markRead(id) {
    const { data } = await httpClient.patch(API_ENDPOINTS.NOTIFICATIONS.MARK_READ(id));
    return data;
  },

  async markAllRead() {
    const { data } = await httpClient.post(API_ENDPOINTS.NOTIFICATIONS.MARK_ALL_READ);
    return data; // { updated_count }
  },
};
