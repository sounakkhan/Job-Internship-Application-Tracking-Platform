import axios from 'axios';

const axiosClient = axios.create({
  baseURL: '/api',
});

// Attach JWT token to every request automatically
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');

  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default axiosClient;
