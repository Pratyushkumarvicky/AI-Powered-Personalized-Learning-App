import axios from 'axios';

const API = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || ''}/api`,
  timeout: 60000,
  headers: { 'Content-Type': 'application/json' }
});

/* Attach JWT token to every request */
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('smarttutor_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
}, (error) => Promise.reject(error));

/* Handle 401 responses */
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('smarttutor_token');
      localStorage.removeItem('smarttutor_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default API;
