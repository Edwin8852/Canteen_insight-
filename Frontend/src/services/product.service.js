import api from './api';

export const productService = {
  getAll: async () => {
    const response = await api.get('/products');
    return response.data.data;
  },

  getStats: async () => {
    const response = await api.get('/products/stats');
    return response.data.data;
  },
  
  getById: async (id) => {
    const response = await api.get(`/products/${id}`);
    return response.data.data;
  },
  
  create: async (formData) => {
    const response = await api.post('/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data.data;
  },
  
  update: async (id, formData) => {
    const response = await api.put(`/products/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data.data;
  },
  
  delete: async (id) => {
    const response = await api.delete(`/products/${id}`);
    return response.data.data;
  }
};
