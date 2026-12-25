import httpClient from '../httpClient';
import { API_ENDPOINTS } from '../endpoints';

export const slaApi = {
  async listPolicies(params = {}) {
    const { data } = await httpClient.get(API_ENDPOINTS.TICKETS.SLA_POLICIES, { params });
    return Array.isArray(data) ? data : data?.results || [];
  },

  async getPolicy(id) {
    const { data } = await httpClient.get(API_ENDPOINTS.TICKETS.SLA_POLICY_DETAIL(id));
    return data;
  },

  async createPolicy(payload) {
    const { data } = await httpClient.post(API_ENDPOINTS.TICKETS.SLA_POLICIES, payload);
    return data;
  },

  async updatePolicy(id, payload) {
    const { data } = await httpClient.patch(API_ENDPOINTS.TICKETS.SLA_POLICY_DETAIL(id), payload);
    return data;
  },
};
