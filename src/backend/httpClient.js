import axios from 'axios';
import { BACKEND_CONFIG } from './config';
import { API_ENDPOINTS } from './endpoints';

export const TOKEN_STORAGE_KEYS = {
  ACCESS: 'campusfix_access_token',
  REFRESH: 'campusfix_refresh_token',
};

export function saveTokens({ access, refresh }) {
  if (access) sessionStorage.setItem(TOKEN_STORAGE_KEYS.ACCESS, access);
  if (refresh) sessionStorage.setItem(TOKEN_STORAGE_KEYS.REFRESH, refresh);
}

export function clearTokens() {
  sessionStorage.removeItem(TOKEN_STORAGE_KEYS.ACCESS);
  sessionStorage.removeItem(TOKEN_STORAGE_KEYS.REFRESH);
}

export function getAccessToken() {
  return sessionStorage.getItem(TOKEN_STORAGE_KEYS.ACCESS);
}

export function getRefreshToken() {
  return sessionStorage.getItem(TOKEN_STORAGE_KEYS.REFRESH);
}

/**
 * Extracts clean, human-readable error messages from DRF serializer/validation payloads
 * without exposing raw sensitive headers or credentials.
 */
export function extractApiErrorMessage(data, fallback = 'Request failed. Please try again.') {
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  if (data.detail) return String(data.detail);
  if (data.message) return String(data.message);
  if (Array.isArray(data.non_field_errors) && data.non_field_errors.length > 0) {
    return String(data.non_field_errors[0]);
  }
  if (typeof data === 'object') {
    const entries = Object.entries(data);
    if (entries.length > 0) {
      const [field, val] = entries[0];
      const msg = Array.isArray(val) ? val[0] : typeof val === 'string' ? val : JSON.stringify(val);
      return `${field.replace(/_/g, ' ')}: ${msg}`;
    }
  }
  return fallback;
}

const httpClient = axios.create({
  baseURL: BACKEND_CONFIG.apiBaseUrl,
  timeout: 30000, // Accommodates Render cold-start wakeups
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

httpClient.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

let isRefreshing = false;
let pendingQueue = [];

const flushQueue = (error, token = null) => {
  pendingQueue.forEach((item) => {
    if (error) item.reject(error);
    else item.resolve(token);
  });
  pendingQueue = [];
};

httpClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Automatic SimpleJWT refresh with rotation (stores both new access AND new rotated refresh)
    if (
      error.response?.status === 401 &&
      !originalRequest?._retry &&
      !originalRequest?.url?.includes(API_ENDPOINTS.AUTH.LOGIN) &&
      !originalRequest?.url?.includes(API_ENDPOINTS.AUTH.REGISTER) &&
      !originalRequest?.url?.includes(API_ENDPOINTS.AUTH.REFRESH)
    ) {
      const refreshToken = getRefreshToken();
      if (refreshToken) {
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            pendingQueue.push({ resolve, reject });
          }).then((newAccess) => {
            originalRequest.headers.Authorization = `Bearer ${newAccess}`;
            return httpClient(originalRequest);
          });
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          const { data } = await axios.post(
            `${BACKEND_CONFIG.apiBaseUrl}${API_ENDPOINTS.AUTH.REFRESH}`,
            { refresh: refreshToken },
            { timeout: 20000 }
          );
          if (data?.access) {
            saveTokens({ access: data.access, refresh: data.refresh || refreshToken });
            flushQueue(null, data.access);
            originalRequest.headers.Authorization = `Bearer ${data.access}`;
            return httpClient(originalRequest);
          }
        } catch (refreshError) {
          flushQueue(refreshError, null);
          clearTokens();
        } finally {
          isRefreshing = false;
        }
      }
    }

    const normalizedError = {
      status: error.response?.status || 0,
      message: extractApiErrorMessage(
        error.response?.data,
        error.code === 'ERR_NETWORK'
          ? 'Unable to reach CampusFix backend server. Check internet or Render wakeup.'
          : error.message
      ),
      code:
        error.code === 'ERR_NETWORK'
          ? 'BACKEND_OFFLINE'
          : error.response?.status === 403
            ? 'FORBIDDEN'
            : error.response?.status === 401
              ? 'UNAUTHORIZED'
              : 'API_ERROR',
      details: error.response?.data || null,
    };

    return Promise.reject(normalizedError);
  }
);

export async function checkBackendHealth() {
  try {
    const res = await axios.get(BACKEND_CONFIG.healthUrl, { timeout: 12000 });
    return res.data?.status === 'ok';
  } catch {
    return false;
  }
}

export default httpClient;
