import axios from 'axios';

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Attach JWT Bearer token to every outgoing request if present
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('securetrack_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Normalize API errors and handle expired/invalid tokens
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('securetrack_token');
      localStorage.removeItem('securetrack_user');
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
