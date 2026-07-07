import api from './api';

export const categoryService = {
  getAll: async () => {
    const response = await api.get('/categories');
    return response.data.data;
  },

  getStats: async () => {
    const response = await api.get('/categories/stats');
    return response.data.data;
  },
  
  getById: async (id) => {
    const response = await api.get(`/categories/${id}`);
    return response.data.data;
  },
  
  create: async (formData) => {
    // Note: formData must be FormData object since we are uploading images
    const response = await api.post('/categories', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data.data;
  },
  
  update: async (id, formData) => {
    const response = await api.put(`/categories/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data.data;
  },
  
  delete: async (id) => {
    const response = await api.delete(`/categories/${id}`);
    return response.data.data;
  }
};
