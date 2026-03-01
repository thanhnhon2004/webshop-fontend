import axios from 'axios';
import { getToken, getRefreshToken, setToken, setRefreshToken, clearAuth } from '../utils/auth';

const API_BASE = `${import.meta.env.VITE_BASE_URL}/api`;

// Tạo Axios instance
export const apiClient = axios.create({
  baseURL: API_BASE,
});

// Request interceptor: đính kèm Authorization header
apiClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: tự động refresh token khi 401 và retry 1 lần
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    // Avoid retrying auth endpoints (login/register/refresh) or static requests
    const url = originalRequest?.url || '';
    const isAuthEndpoint = url.includes('/users/login') || url.includes('/users/register') || url.includes('/tokens/refresh');

    // Tránh lặp vô hạn: chỉ retry 1 lần
    if (status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;
      try {
        const refreshToken = getRefreshToken();
        if (!refreshToken) {
          // No refresh token available — clear auth and surface a clearer error
          clearAuth();
          throw new Error('No refresh token available — please login again');
        }

        // Gọi refresh endpoint (dùng axios gốc để tránh interceptor)
        const refreshRes = await axios.post(`${API_BASE}/tokens/refresh`, { refreshToken });
        const payload = refreshRes?.data?.data;

        if (payload?.accessToken && payload?.refreshToken) {
          setToken(payload.accessToken);
          setRefreshToken(payload.refreshToken);
          // Cập nhật header và retry
          originalRequest.headers = originalRequest.headers || {};
          originalRequest.headers.Authorization = `Bearer ${payload.accessToken}`;
          return apiClient(originalRequest);
        }
        throw new Error('Invalid refresh response');
      } catch (refreshErr) {
        // Refresh failed: clear auth and reject
        clearAuth();
        return Promise.reject(refreshErr);
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => apiClient.post(`/users/register`, data),
  login: (data) => apiClient.post(`/users/login`, data),
  getProfile: () => apiClient.get(`/users/profile`),
  // Chỉ dành cho admin
  adminCreateUser: (data) => apiClient.post(`/users/admin/users`, data),
};

export const productAPI = {
  getAll: (params) => apiClient.get(`/products`, { params }),
  getDetail: (id) => apiClient.get(`/products/${id}`),
  create: (data) => apiClient.post(`/products`, data),
  update: (id, data) => apiClient.put(`/products/${id}`, data),
  remove: (id) => apiClient.delete(`/products/${id}`),
  updateStock: (id, data) => apiClient.patch(`/products/${id}/stock`, data),
};

export const cartAPI = {
  get: (userId) => apiClient.get(`/carts/${userId}`),
  add: (userId, data) => apiClient.post(`/carts/${userId}/add`, data),
  update: (userId, productId, data) => apiClient.put(`/carts/${userId}/item/${productId}`, data),
  remove: (userId, productId) => apiClient.delete(`/carts/${userId}/item/${productId}`),
  clear: (userId) => apiClient.delete(`/carts/${userId}`),
};

export const voucherAPI = {
  validate: (data) => apiClient.post(`/vouchers/validate-voucher`, data),
  getAvailable: () => apiClient.get(`/vouchers/available-vouchers`),
  createAdmin: (data) => apiClient.post(`/vouchers/admin/vouchers`, data),
  listAdmin: () => apiClient.get(`/vouchers/admin/vouchers`),
  updateAdmin: (id, data) => apiClient.patch(`/vouchers/admin/vouchers/${id}`, data),
  deleteAdmin: (id) => apiClient.delete(`/vouchers/admin/vouchers/${id}`),
};

export const shippingAPI = {
  calculate: (data) => apiClient.post(`/shipping/calculate-shipping`, data),
  getProvinces: () => apiClient.get(`/shipping/provinces`),
  getDistricts: (province) => apiClient.get(`/shipping/provinces/${province}/districts`),
  createAdmin: (data) => apiClient.post(`/shipping/admin/shipping-fees`, data),
  listAdmin: () => apiClient.get(`/shipping/admin/shipping-fees`),
  updateAdmin: (id, data) => apiClient.patch(`/shipping/admin/shipping-fees/${id}`, data),
  deleteAdmin: (id) => apiClient.delete(`/shipping/admin/shipping-fees/${id}`),
};

export const orderAPI = {
  checkout: (userId, data) => apiClient.post(`/orders/${userId}/checkout`, data),
  getUserOrders: (userId, params) => apiClient.get(`/orders/${userId}`, { params }),
  getDetail: (userId, orderId) => apiClient.get(`/orders/${userId}/${orderId}`),
  // Thêm các hàm cho admin
  adminGetAll: (params) => apiClient.get(`/orders/admin/all-orders`, { params }),
  adminUpdateStatus: (orderId, data) => apiClient.put(`/orders/${orderId}/status`, data),
  adminUpdatePayment: (orderId, data) => apiClient.put(`/orders/admin/orders/${orderId}/payment`, data),
};

export const userAdminAPI = {
  list: (params) => apiClient.get(`/users`, { params }),
  lockToggle: (userId, isLocked) => apiClient.put(`/users/${userId}/lock`, { isLocked }),
  updateRole: (userId, role) => apiClient.put(`/users/admin/users/${userId}`, { role }),
};

