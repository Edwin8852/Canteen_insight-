import api from './api';

export const comboService = {
  getAllCombos: async () => {
    const response = await api.get('/combos');
    return response.data.data;
  },

  getCombo: async (id) => {
    const response = await api.get(`/combos/${id}`);
    return response.data.data;
  },

  createCombo: async (comboData) => {
    const response = await api.post('/combos', comboData);
    return response.data.data;
  },

  updateCombo: async (id, comboData) => {
    const response = await api.put(`/combos/${id}`, comboData);
    return response.data.data;
  },

  deleteCombo: async (id) => {
    const response = await api.delete(`/combos/${id}`);
    return response.data.data;
  },

  uploadImage: async (imageFile) => {
    const formData = new FormData();
    formData.append('image', imageFile);
    
    const response = await api.post('/uploads/combo-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  changeStatus: async (id, status) => {
    const response = await api.put(`/combos/${id}`, { status });
    return response.data.data;
  }
};
