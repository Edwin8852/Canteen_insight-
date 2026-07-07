import api from './api';

export const analyticsService = {
  getDashboardKPIs: async (dateRange) => {
    const response = await api.get('/analytics/dashboard', { params: { dateRange } });
    return response.data.data;
  },

  getRevenueAnalytics: async (dateRange) => {
    const response = await api.get('/analytics/revenue', { params: { dateRange } });
    return response.data.data;
  },

  getSalesAnalytics: async (dateRange) => {
    const response = await api.get('/analytics/sales', { params: { dateRange } });
    return response.data.data;
  },

  getCategoryDistribution: async (dateRange) => {
    const response = await api.get('/analytics/categories', { params: { dateRange } });
    return response.data.data;
  },

  getPaymentAnalytics: async (dateRange) => {
    const response = await api.get('/analytics/payments', { params: { dateRange } });
    return response.data.data;
  },

  getInventoryIntelligence: async (dateRange) => {
    const response = await api.get('/analytics/inventory', { params: { dateRange } });
    return response.data.data;
  },

  getForecast: async (dateRange) => {
    const response = await api.get('/analytics/forecast', { params: { dateRange } });
    return response.data.data;
  },
};
