import api from './api';

export const dashboardService = {
  getStats: async () => {
    const response = await api.get('/dashboard/stats');
    return response.data.data;
  },

  getStaffSummary: async () => {
    const response = await api.get('/dashboard/staff');
    return response.data.data;
  },

  getWeeklySales: async () => {
    const response = await api.get('/dashboard/weekly-sales');
    return response.data.data;
  },

  getRecentOrders: async () => {
    const response = await api.get('/dashboard/recent-orders');
    return response.data.data;
  },

  getAlerts: async () => {
    const response = await api.get('/dashboard/alerts');
    return response.data.data;
  },

  getNotifications: async () => {
    const response = await api.get('/dashboard/notifications');
    return response.data.data;
  },

  getTopProducts: async () => {
    const response = await api.get('/dashboard/top-products');
    return response.data.data;
  },

  getTopCategories: async () => {
    const response = await api.get('/dashboard/top-categories');
    return response.data.data;
  },

  getPaymentSummary: async () => {
    const response = await api.get('/dashboard/payment-summary');
    return response.data.data;
  },

  getProductionSummary: async () => {
    const response = await api.get('/dashboard/production-summary');
    return response.data.data;
  },

  getInventorySummary: async () => {
    const response = await api.get('/dashboard/inventory-summary');
    return response.data.data;
  },

  getBusinessInsights: async () => {
    const response = await api.get('/dashboard/business-insights');
    return response.data.data;
  },

  getActiveCombos: async () => {
    const response = await api.get('/dashboard/active-combos');
    return response.data.data;
  }
};
