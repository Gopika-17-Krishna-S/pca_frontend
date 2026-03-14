import axios from 'axios';
import { Platform } from 'react-native';

const getBaseUrl = () => {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;
  if (Platform.OS === 'web') return 'http://127.0.0.1:8000/api';
  if (Platform.OS === 'android') return 'http://10.0.2.2:8000/api';
  return 'http://10.116.247.84:8000/api';
};

const API_URL = getBaseUrl();

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// In-memory token storage (works for web + native)
let authToken = null;

export const setAuthToken = (token) => {
  authToken = token;
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
};

export const getAuthToken = () => authToken;

// --- Auth ---
export const loginUser = async (username, password) => {
  const response = await api.post('/token/', { username, password });
  return response.data; // { access, refresh }
};

// --- Customers ---
export const getCustomers = async () => {
  const response = await api.get('/customers/');
  return response.data;
};

export const addCustomer = async (customerData) => {
  const response = await api.post('/customers/', customerData);
  return response.data;
};

// --- Payments ---
export const getPaymentHistory = async (accountNumber) => {
  const response = await api.get(`/payments/${accountNumber}/`);
  return response.data;
};

export const makePayment = async (paymentData) => {
  const response = await api.post('/payments/', paymentData);
  return response.data;
};

export default api;
