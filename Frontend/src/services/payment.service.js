import api from './api';

export const paymentService = {
  processPayment: async (paymentData) => {
    // paymentData format expected: { orderId, paymentMethod, status, transactionId }
    const response = await api.post('/payments/process', paymentData);
    return response.data.data;
  }
};
