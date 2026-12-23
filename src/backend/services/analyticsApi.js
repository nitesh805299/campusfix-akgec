import httpClient from '../httpClient';
import { API_ENDPOINTS } from '../endpoints';

export const analyticsApi = {
  async getSummary(params = {}) {
    const { data } = await httpClient.get(API_ENDPOINTS.ANALYTICS.SUMMARY, { params });
    return data;
  },

  async getDepartments(params = {}) {
    const { data } = await httpClient.get(API_ENDPOINTS.ANALYTICS.DEPARTMENTS, { params });
    return Array.isArray(data) ? data : data?.results || [];
  },

  async getTechnicians(params = {}) {
    const { data } = await httpClient.get(API_ENDPOINTS.ANALYTICS.TECHNICIANS, { params });
    return Array.isArray(data) ? data : data?.results || [];
  },
};
