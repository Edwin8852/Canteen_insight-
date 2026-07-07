import api from './api';

export const paymentService = {
  processPayment: async (paymentData) => {
    // paymentData format expected: { orderId, paymentMethod, status, transactionId }
    const response = await api.post('/payments/process', paymentData);
    return response.data.data;
  },

  getAll: async () => {
    const response = await api.get('/payments');
    return response.data.data;
  },
  
  getByOrderId: async (orderId) => {
    const response = await api.get(`/payments/order/${orderId}`);
    return response.data.data;
  },

  // TODO: Connect to backend when API is ready.
  // Currently returning fallback mock data for the UI so it doesn't break.
  getStats: async (payments = []) => {
    // If we have actual payments loaded on the frontend, we can calculate some real stats here!
    // Since the backend API doesn't exist, doing it client-side is a safe workaround.
    const today = new Date().toISOString().split('T')[0];
    
    let todaysRevenue = 0;
    let todaysPayments = 0;
    let pendingPayments = 0;
    let failedPayments = 0;
    let refundedPayments = 0;
    let totalRevenue = 0;

    payments.forEach(p => {
      const isToday = p.createdAt?.startsWith(today);
      const amount = Number(p.amount) || 0;

      if (p.status === 'Paid') {
        totalRevenue += amount;
        if (isToday) todaysRevenue += amount;
      }

      if (isToday) todaysPayments++;
      
      if (p.status === 'Pending') pendingPayments++;
      if (p.status === 'Failed') failedPayments++;
      if (p.status === 'Refunded') refundedPayments++;
    });

    return {
      todaysRevenue,
      todaysPayments,
      pendingPayments,
      failedPayments,
      refundedPayments,
      totalRevenue
    };
  }
};
