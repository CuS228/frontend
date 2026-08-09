import axios from 'axios';

const API_URL = 'http://192.168.1.72:5000';

const api = axios.create({
  baseURL: API_URL,
});

// Добавляем токен в заголовки
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    console.log('🔑 Токен добавлен в запрос');
  }
  return config;
});


// 🚗 Сервис автомобилей
export const carService = {
  getAll: () => api.get('/cars'),
  getById: (id) => api.get(`/cars/${id}`),
  create: (data) => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      if (key === 'photos' && Array.isArray(data[key])) {
        data[key].forEach(file => {
          if (file instanceof File) {
            formData.append('photos', file);
          }
        });
      } else if (key !== 'photos') {
        formData.append(key, data[key]);
      }
    });
    return api.post('/cars', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  update: (id, data) => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      if (key === 'photos' && Array.isArray(data[key])) {
        data[key].forEach(file => {
          if (file instanceof File) {
            formData.append('photos', file);
          }
        });
      } else if (key !== 'photos') {
        formData.append(key, data[key]);
      }
    });
    return api.put(`/cars/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  delete: (id) => api.delete(`/cars/${id}`),
  addPhoto: (carId, file) => {
    const formData = new FormData();
    formData.append('photo', file);
    return api.post(`/cars/${carId}/photos`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  deletePhoto: (carId, photoId) => api.delete(`/cars/${carId}/photos/${photoId}`),
};


// 🔧 Сервис услуг
export const serviceService = {
  getAll: () => api.get('/services'),
  getById: (id) => api.get(`/services/${id}`),
  create: (data) => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      if (key === 'photo' && data[key]) {
        formData.append(key, data[key]);
      } else if (key !== 'photo') {
        formData.append(key, data[key]);
      }
    });
    return api.post('/services', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  update: (id, data) => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      if (key === 'photo' && data[key] instanceof File) {
        formData.append(key, data[key]);
      } else if (key !== 'photo') {
        formData.append(key, data[key]);
      }
    });
    return api.put(`/services/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  delete: (id) => api.delete(`/services/${id}`),
  addPhoto: (serviceId, file) => {
    const formData = new FormData();
    formData.append('photo', file);
    return api.post(`/services/${serviceId}/photos`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  deletePhoto: (serviceId, photoId) => api.delete(`/services/${serviceId}/photos/${photoId}`),
};

// 📋 Сервис заявок
export const orderService = {
  create: (data) => api.post('/orders', data),
  getAll: () => api.get('/orders'),
  getById: (id) => api.get(`/orders/${id}`),
  update: (id, data) => api.put(`/orders/${id}`, data),
  delete: (id) => api.delete(`/orders/${id}`),
};

// 🔐 Сервис аутентификации
export const authService = {
  login: (username, password) => api.post('/auth/login', { username, password }),
  getMe: () => api.get('/auth/me'),
};

// ✅ ЭКСПОРТИРУЕМ api ОБЪЕКТ
export { api };

export default api;
