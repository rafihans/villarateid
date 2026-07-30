import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
});

api.interceptors.request.use((config) => {
  const adminToken = localStorage.getItem('spk_villa_token');
  const userToken = localStorage.getItem('spk_user_token');
  const isAdminPage = typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');
  // di halaman admin, utamakan token admin; di halaman publik, utamakan token user.
  // ini penting karena satu browser bisa punya kedua token sekaligus (misal owner situs
  // sedang login admin sambil juga login sebagai user biasa untuk testing).
  const token = isAdminPage ? (adminToken || userToken) : (userToken || adminToken);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 403 && error.response.data?.message?.includes('Token')) {
      localStorage.removeItem('spk_villa_token');
      localStorage.removeItem('spk_villa_user');
    }
    return Promise.reject(error);
  }
);

export const IMAGE_BASE_URL = API_BASE_URL;
export default api;
