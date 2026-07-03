// Simulated AI Analytics
import Product from '../product/product.model.js';
import salesService from '../sales/sales.service.js';

class AnalyticsService {
  async getInsights() {
    // In a real AI module, this would pass data to a model.
    // For now, we simulate insights based on existing data.
    const products = await Product.findAll();
    const sales = await salesService.getSalesSummary('monthly');

    // Simulate AI findings
    return {
      trendingProducts: products.slice(0, 3).map(p => p.productName),
      peakHours: '12:30 PM - 2:00 PM',
      inventoryAlert: 'Tea consumption is 20% higher than last month. Consider increasing minimum stock.',
      revenueForecast: `Based on current trends, next month's revenue is estimated to be ₹${(sales.totalRevenue * 1.1).toFixed(2)}`
    };
  }
}

export default new AnalyticsService();
