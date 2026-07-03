import api from './api';

export const dashboardService = {
  getStats: async () => {
    try {
      const response = await api.get('/dashboard/stats');
      return response.data.data;
    } catch (error) {
      // Mock Data Fallback if API is missing or fails
      return {
        totalUsers: 15,
        totalProducts: 42,
        lowStockCount: 3,
        todayRevenue: 2450.50,
        todayOrders: 18,
        pendingOrders: 5,
        activeCombos: 4
      };
    }
  },

  getSalesSummary: async () => {
    try {
      const response = await api.get('/sales/summary?filter=weekly');
      return response.data.data;
    } catch (error) {
      // Mock data for Recharts
      return {
        chartData: [
          { name: 'Mon', sales: 400 },
          { name: 'Tue', sales: 300 },
          { name: 'Wed', sales: 550 },
          { name: 'Thu', sales: 450 },
          { name: 'Fri', sales: 700 },
          { name: 'Sat', sales: 850 },
          { name: 'Sun', sales: 900 },
        ]
      };
    }
  },

  getRecentOrders: async () => {
    try {
      const response = await api.get('/orders');
      return response.data.data.slice(0, 5); // Return top 5
    } catch (error) {
      return [
        { orderNumber: 'ORD-A1B2', netAmount: 150.00, status: 'Confirmed', createdAt: new Date().toISOString() },
        { orderNumber: 'ORD-X9Y8', netAmount: 45.50, status: 'Pending', createdAt: new Date().toISOString() },
        { orderNumber: 'ORD-M4N5', netAmount: 320.00, status: 'Confirmed', createdAt: new Date().toISOString() },
      ];
    }
  },

  getNotifications: async () => {
    try {
      const response = await api.get('/notifications/unread');
      return response.data.data;
    } catch (error) {
      return [
        { type: 'LowStock', title: 'Low Stock Alert', message: 'Coffee beans are running low.', createdAt: new Date().toISOString() },
        { type: 'NewOrder', title: 'New Big Order', message: 'Order ORD-M4N5 requires immediate attention.', createdAt: new Date().toISOString() },
      ];
    }
  },

  getAIInsights: async () => {
    try {
      const response = await api.get('/analytics/insights');
      return response.data.data;
    } catch (error) {
      return {
        trendingProducts: ['Filter Coffee', 'Veg Sandwich', 'Masala Dosa'],
        peakHours: '12:00 PM - 2:00 PM',
        inventoryAlert: 'Increase milk stock by 15% for upcoming weekend.',
        revenueForecast: 'Expected ₹12,000 revenue tomorrow based on historical trends.'
      };
    }
  }
};
