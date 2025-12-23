import axios from 'axios';

// Docker 部署时使用相对路径，让 nginx 代理
// 本地开发时使用完整 URL
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器 - 添加 Token
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('admin_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// 响应拦截器 - 处理认证错误
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('admin_token');
        // 使用 basePath 重定向
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject(error);
  }
);

// API 方法封装
export const authApi = {
  login: (username: string, password: string) =>
    api.post('/auth/login', { username, password }),
  me: () => api.get('/auth/me'),
};

export const usersApi = {
  list: (page = 1, limit = 10) =>
    api.get('/users', { params: { page, limit } }),
  get: (id: string) => api.get(`/users/${id}`),
  delete: (id: string) => api.delete(`/users/${id}`),
};

export const cuisinesApi = {
  list: () => api.get('/cuisines'),
  create: (data: { name: string; emoji: string; category?: string }) =>
    api.post('/cuisines', data),
  update: (id: string, data: Partial<{ name: string; emoji: string; category: string }>) =>
    api.put(`/cuisines/${id}`, data),
  delete: (id: string) => api.delete(`/cuisines/${id}`),
};

export const recipesApi = {
  list: (page = 1, limit = 10, cuisineId?: string) =>
    api.get('/recipes', { params: { page, limit, cuisineId } }),
  get: (id: string) => api.get(`/recipes/${id}`),
  delete: (id: string) => api.delete(`/recipes/${id}`),
};

export const statsApi = {
  get: () => api.get('/stats'),
};
