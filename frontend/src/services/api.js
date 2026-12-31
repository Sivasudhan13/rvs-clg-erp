import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor — attach Bearer token if stored (works across Vercel <-> Render & localhost)
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('rvs_auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';

    // Redirect to login on 401, unless we're already on the auth endpoints
    if (status === 401 && !requestUrl.includes('/auth/login') && !requestUrl.includes('/auth/me')) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('rvs_auth_token');
        if (!window.location.pathname.startsWith('/login')) {
          window.location.replace('/login');
        }
      }
    }

    // Normalize error shape
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred';

    const errors = error.response?.data?.errors || [];

    const normalizedError = new Error(message);
    normalizedError.status = status;
    normalizedError.errors = errors;
    normalizedError.originalError = error;

    return Promise.reject(normalizedError);
  }
);

export default api;
