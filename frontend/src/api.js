import axios from 'axios';

const API_URL = 'http://localhost:8000/api'; // In production, use env or relative path if proxied

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const login = (data) => api.post('/auth/login', data);
export const register = (data) => api.post('/auth/register', data);
export const redeem = (data) => api.post('/auth/redeem', data);

export const adminLogin = (data) => api.post('/admin/login', data);
export const generateCodes = (data) => api.post('/admin/generate_codes', data);
export const toggleRegistration = (enabled) => api.post('/admin/toggle_registration', { enabled });
export const getSettings = () => api.post('/admin/get_settings');
export const getCodes = () => api.post('/admin/get_codes');
