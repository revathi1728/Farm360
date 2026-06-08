import axios from 'axios';

// Create central Axios instance
const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor to attach JWT token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor to catch global token expirations / auth issues
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const { response } = error;
    
    // Automatically wipe session and redirect to login on 401 responses
    if (response && response.status === 401) {
      const isLoginPath = window.location.pathname === '/login';
      if (!isLoginPath) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        // Force reload to let router capture auth state change
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

export default API;
