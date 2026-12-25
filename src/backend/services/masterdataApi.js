import httpClient from '../httpClient';
import { API_ENDPOINTS } from '../endpoints';

export const masterdataApi = {
  async listDepartments(params = {}) {
    const { data } = await httpClient.get(API_ENDPOINTS.MASTERDATA.DEPARTMENTS, { params });
    return Array.isArray(data) ? data : data?.results || [];
  },

  async getDepartment(id) {
    const { data } = await httpClient.get(API_ENDPOINTS.MASTERDATA.DEPARTMENT_DETAIL(id));
    return data;
  },

  async createDepartment(payload) {
    const { data } = await httpClient.post(API_ENDPOINTS.MASTERDATA.DEPARTMENTS, payload);
    return data;
  },

  async updateDepartment(id, payload) {
    const { data } = await httpClient.patch(API_ENDPOINTS.MASTERDATA.DEPARTMENT_DETAIL(id), payload);
    return data;
  },

  async listLocations(params = {}) {
    const { data } = await httpClient.get(API_ENDPOINTS.MASTERDATA.LOCATIONS, { params });
    return Array.isArray(data) ? data : data?.results || [];
  },

  async getLocation(id) {
    const { data } = await httpClient.get(API_ENDPOINTS.MASTERDATA.LOCATION_DETAIL(id));
    return data;
  },

  async createLocation(payload) {
    const { data } = await httpClient.post(API_ENDPOINTS.MASTERDATA.LOCATIONS, payload);
    return data;
  },

  async updateLocation(id, payload) {
    const { data } = await httpClient.patch(API_ENDPOINTS.MASTERDATA.LOCATION_DETAIL(id), payload);
    return data;
  },

  async listCategories(params = {}) {
    const { data } = await httpClient.get(API_ENDPOINTS.MASTERDATA.CATEGORIES, { params });
    return Array.isArray(data) ? data : data?.results || [];
  },

  async getCategory(id) {
    const { data } = await httpClient.get(API_ENDPOINTS.MASTERDATA.CATEGORY_DETAIL(id));
    return data;
  },

  async createCategory(payload) {
    const { data } = await httpClient.post(API_ENDPOINTS.MASTERDATA.CATEGORIES, payload);
    return data;
  },

  async updateCategory(id, payload) {
    const { data } = await httpClient.patch(API_ENDPOINTS.MASTERDATA.CATEGORY_DETAIL(id), payload);
    return data;
  },
};
