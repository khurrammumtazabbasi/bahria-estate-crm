import axios from 'axios';

// Base Axios instance: uses VITE_API_URL in production (Vercel) and Vite proxy (/api) locally
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request Interceptor: Attach JWT Bearer token from sessionStorage
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('bahria_crm_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Clear session and redirect on 401 (except login attempts)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || '';
    if (error.response && error.response.status === 401 && !requestUrl.includes('/auth/login')) {
      sessionStorage.removeItem('bahria_crm_token');
      sessionStorage.removeItem('bahria_crm_user');
      window.dispatchEvent(new Event('auth:expired'));

      if (window.location.pathname !== '/' && window.location.pathname !== '/login') {
        window.location.href = '/login?expired=1';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
