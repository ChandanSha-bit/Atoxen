import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Create a configured axios instance
const api = axios.create({
  baseURL: API_URL,
  timeout: 120000,
});

// ── Request interceptor — attach JWT ──
api.interceptors.request.use(
  (config) => {
    try {
      const stored = localStorage.getItem('atoxen-storage');
      if (stored) {
        const { state } = JSON.parse(stored);
        if (state?.token && state.token !== 'demo-token') {
          config.headers.Authorization = `Bearer ${state.token}`;
        }
      }
    } catch {
      // Ignore parse errors
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor — handle 401 with refresh token rotation ──
let isRefreshing = false;
let failedQueue  = [];

function processQueue(error, token = null) {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token);
  });
  failedQueue = [];
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Only attempt refresh on 401, not on the refresh endpoint itself
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/api/auth/refresh') &&
      !originalRequest.url?.includes('/api/auth/login')
    ) {
      if (isRefreshing) {
        // Queue this request until refresh completes
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(token => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Try to get refresh token from store
        const stored = localStorage.getItem('atoxen-storage');
        const { state } = stored ? JSON.parse(stored) : {};
        const refreshToken = state?.refreshToken;

        if (refreshToken) {
          const res = await axios.post(`${API_URL}/api/auth/refresh`, { refreshToken });
          const { token: newToken, refreshToken: newRefreshToken } = res.data;

          // Update store with new tokens
          if (stored) {
            const parsed = JSON.parse(stored);
            parsed.state.token        = newToken;
            parsed.state.refreshToken = newRefreshToken;
            localStorage.setItem('atoxen-storage', JSON.stringify(parsed));
          }

          processQueue(null, newToken);
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return api(originalRequest);
        }
      } catch {
        processQueue(error, null);
      } finally {
        isRefreshing = false;
      }

      // Refresh failed — clear auth and redirect to login
      localStorage.removeItem('atoxen-storage');
      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

export default api;
export { API_URL };
