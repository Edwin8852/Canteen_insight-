import Product from '../product/product.model.js';
import Order from '../order/order.model.js';
import User from '../auth/auth.model.js';
import salesService from '../sales/sales.service.js';
import { Op } from 'sequelize';

class DashboardService {
  async getDashboardStats() {
    const totalUsers = await User.count();
    const totalProducts = await Product.count();
    const products = await Product.findAll();
    const safeLowStockCount = products.filter(p => p.availableQuantity <= p.minimumStock).length;

    // Get today's sales
    const todaySales = await salesService.getSalesSummary('daily');

    // Get Pending Orders
    const pendingOrders = await Order.count({
      where: { status: 'Pending' }
    });

    return {
      totalUsers,
      totalProducts,
      lowStockCount: safeLowStockCount,
      todayRevenue: todaySales.totalRevenue,
      todayOrders: todaySales.totalOrders,
      pendingOrders
    };
  }
}

export default new DashboardService();
