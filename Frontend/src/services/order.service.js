import api from './api';

export const orderService = {
  create: async (orderData) => {
    // orderData format expected: { items: [{ productId, quantity }], taxAmount, discountAmount }
    const response = await api.post('/orders', orderData);
    return response.data.data;
  },
  
  getAll: async () => {
    const response = await api.get('/orders');
    return response.data.data;
  },
  
  getById: async (id) => {
    const response = await api.get(`/orders/${id}`);
    return response.data.data;
  }
};
