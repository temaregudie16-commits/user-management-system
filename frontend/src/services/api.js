import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
const TOKEN_KEY = 'edumanage_token';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Normalize error messages so UI can show something friendly.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || '';
    const isAuthCall = url.includes('/auth/login');
    if (status === 401 && !isAuthCall) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem('edumanage_admin');
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }
    const message =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      (error?.code === 'ECONNABORTED' ? 'Request timed out. Please try again.' : null) ||
      (error?.request && !error?.response ? 'Cannot reach the server. Make sure the backend is running on http://localhost:8080.' : null) ||
      error?.message ||
      'An unexpected error occurred.';

    const enriched = new Error(message);
    enriched.status = status;
    enriched.data = error?.response?.data;
    enriched.original = error;
    return Promise.reject(enriched);
  }
);

export default api;
