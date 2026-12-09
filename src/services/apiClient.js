import axios from 'axios';

/**
 * Centralized Axios client for CampusFix (AKGEC) backend integration.
 * Matches friend's Postman Collection base URL: http://127.0.0.1:4000/api/v1
 */
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:4000/api/v1';

export const TOKEN_STORAGE_KEYS = {
  ACCESS: 'campusfix_access_token',
  REFRESH: 'campusfix_refresh_token',
};

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem(TOKEN_STORAGE_KEYS.ACCESS);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Attempt automatic JWT refresh using POST /auth/token/refresh/ when access token expires
    if (
      error.response?.status === 401 &&
      !originalRequest?._retry &&
      !originalRequest?.url?.includes('/auth/login/') &&
      !originalRequest?.url?.includes('/auth/token/refresh/')
    ) {
      const refreshToken = sessionStorage.getItem(TOKEN_STORAGE_KEYS.REFRESH);
      if (refreshToken) {
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          }).then((newToken) => {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return apiClient(originalRequest);
          });
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          const { data } = await axios.post(`${API_BASE_URL}/auth/token/refresh/`, {
            refresh: refreshToken,
          });
          const newAccess = data?.access || data?.token;
          if (newAccess) {
            sessionStorage.setItem(TOKEN_STORAGE_KEYS.ACCESS, newAccess);
            processQueue(null, newAccess);
            originalRequest.headers.Authorization = `Bearer ${newAccess}`;
            return apiClient(originalRequest);
          }
        } catch (refreshError) {
          processQueue(refreshError, null);
          sessionStorage.removeItem(TOKEN_STORAGE_KEYS.ACCESS);
          sessionStorage.removeItem(TOKEN_STORAGE_KEYS.REFRESH);
        } finally {
          isRefreshing = false;
        }
      }
    }

    const normalizedError = {
      status: error.response?.status || 0,
      message:
        error.response?.data?.detail ||
        error.response?.data?.message ||
        error.message ||
        'Unable to reach CampusFix backend server.',
      code:
        error.response?.data?.code ||
        (error.code === 'ERR_NETWORK' ? 'BACKEND_OFFLINE' : 'API_ERROR'),
      details: error.response?.data || null,
    };

    return Promise.reject(normalizedError);
  }
);

export default apiClient;
