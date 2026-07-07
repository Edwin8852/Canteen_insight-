import Product from '../product/product.model.js';
import Order from '../order/order.model.js';
import User from '../auth/auth.model.js';
import Category from '../category/category.model.js';
import Combo from '../combo/combo.model.js';
import Payment from '../payment/payment.model.js';
import Production from '../production/production.model.js';
import Notification from '../notification/notification.model.js';
import OrderItem from '../order/orderItem.model.js';
import Token from '../token/token.model.js';
import salesService from '../sales/sales.service.js';
import { Op, fn, col, literal } from 'sequelize';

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

    const activeCombos = await Combo.count({
      where: { status: 'Active' }
    });

    return {
      totalUsers,
      totalProducts,
      lowStockCount: safeLowStockCount,
      todayRevenue: todaySales.totalRevenue,
      todayOrders: todaySales.totalOrders,
      pendingOrders,
      activeCombos
    };
  }

  async getStaffDashboardStats() {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const todayOrdersCount = await Order.count({
      where: { createdAt: { [Op.gte]: startOfDay } }
    });

    const activeOrders = await Order.count({
      where: { 
        createdAt: { [Op.gte]: startOfDay },
        status: { [Op.in]: ['Pending', 'Confirmed'] }
      }
    });

    const completedOrders = await Order.count({
      where: { 
        createdAt: { [Op.gte]: startOfDay },
        status: 'Completed'
      }
    });

    const pendingTokens = await Token.count({
      where: {
        createdAt: { [Op.gte]: startOfDay },
        status: { [Op.in]: ['Waiting', 'Preparing', 'Ready'] }
      }
    });

    const todayRevenue = await Payment.sum('amount', {
      where: {
        createdAt: { [Op.gte]: startOfDay },
        status: 'Paid'
      }
    }) || 0;

    const averageOrderValue = todayOrdersCount > 0 ? todayRevenue / todayOrdersCount : 0;

    // Top Selling Product & Combo via JS aggregation to avoid PostgreSQL grouping errors
    const todayOrderItems = await OrderItem.findAll({
      where: { createdAt: { [Op.gte]: startOfDay } },
      include: [
        { model: Product, as: 'product', attributes: ['productName'] },
        { model: Combo, as: 'combo', attributes: ['comboName'] }
      ]
    });

    const productStats = {};
    const comboStats = {};

    todayOrderItems.forEach(item => {
      if (item.productId && item.product) {
        productStats[item.product.productName] = (productStats[item.product.productName] || 0) + item.quantity;
      } else if (item.comboId && item.combo) {
        comboStats[item.combo.comboName] = (comboStats[item.combo.comboName] || 0) + item.quantity;
      }
    });

    let topSellingProduct = null;
    let maxProductQty = 0;
    for (const [name, qty] of Object.entries(productStats)) {
      if (qty > maxProductQty) {
        maxProductQty = qty;
        topSellingProduct = { name, quantity: qty };
      }
    }

    let topSellingCombo = null;
    let maxComboQty = 0;
    for (const [name, qty] of Object.entries(comboStats)) {
      if (qty > maxComboQty) {
        maxComboQty = qty;
        topSellingCombo = { name, quantity: qty };
      }
    }

    const lowStockItems = await Product.count({
      where: {
        availableQuantity: { [Op.lte]: col('minimumStock') }
      }
    });

    const recentOrders = await Order.findAll({
      limit: 10,
      order: [['createdAt', 'DESC']],
      include: [
        { model: User, as: 'creator', attributes: ['name', 'email'] },
        { 
          model: OrderItem, 
          as: 'items',
          include: [
            { model: Product, as: 'product', attributes: ['productName'] },
            { model: Combo, as: 'combo', attributes: ['comboName'] }
          ]
        },
        { model: Token, as: 'token', attributes: ['tokenNumber'] },
        { model: Payment, as: 'payment', attributes: ['paymentMethod', 'status'] }
      ]
    });

    return {
      todayOrders: todayOrdersCount,
      todayRevenue: Number(todayRevenue),
      activeOrders,
      completedOrders,
      pendingTokens,
      averageOrderValue: Math.round(averageOrderValue),
      topSellingProduct,
      topSellingCombo,
      lowStockItems,
      recentOrders: recentOrders.map(o => o.toJSON())
    };
  }

  async getWeeklySales() {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() - i);
      
      const startOfDay = new Date(targetDate);
      startOfDay.setHours(0, 0, 0, 0);
      
      const endOfDay = new Date(targetDate);
      endOfDay.setHours(23, 59, 59, 999);

      const orders = await Order.findAll({
        where: {
          createdAt: {
            [Op.gte]: startOfDay,
            [Op.lte]: endOfDay
          },
          status: {
            [Op.ne]: 'Cancelled'
          }
        }
      });
      const revenue = orders.reduce((sum, order) => sum + Number(order.netAmount), 0);
      data.push({
        day: startOfDay.toLocaleDateString('en-US', { weekday: 'short' }),
        date: startOfDay.toISOString(),
        revenue: revenue,
        orders: orders.length
      });
    }
    return data;
  }

  async getRecentOrders() {
    const orders = await Order.findAll({
      limit: 10,
      order: [['createdAt', 'DESC']],
      include: [
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] }
      ]
    });
    
    // Map to frontend expected format
    return orders.map(o => ({
      ...o.toJSON(),
      customer: o.creator
    }));
  }

  async getAlerts() {
    const alerts = await Notification.findAll({
      order: [['createdAt', 'DESC']],
      limit: 10
    });
    
    // Map to the frontend expected format if needed
    return alerts.map(a => ({
      id: a.id,
      type: a.type,
      title: a.title,
      message: a.message,
      time: a.createdAt,
      isRead: a.isRead,
      relatedModule: a.relatedModule,
      relatedId: a.relatedId
    }));
  }

  async getNotifications() {
    return await Notification.findAll({
      order: [['createdAt', 'DESC']],
      limit: 10
    });
  }

  async getTopProducts() {
    const products = await Product.findAll({
      limit: 5,
      order: [['sellingPrice', 'DESC']]
    });
    
    return products.map(p => ({
      id: p.id,
      name: p.productName,
      price: p.sellingPrice,
      image: p.image
    }));
  }

  async getTopCategories() {
    const categories = await Category.findAll({
      include: [{ model: Product, as: 'products' }]
    });
    return categories.map(c => ({
      name: c.categoryName,
      value: c.products ? c.products.length : 0
    })).filter(c => c.value > 0);
  }

  async getPaymentSummary() {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const payments = await Payment.findAll({
      where: {
        createdAt: {
          [Op.gte]: startOfDay
        }
      }
    });
    
    let cash = 0, upi = 0, card = 0, wallet = 0, pending = 0, failed = 0, refunded = 0;
    
    payments.forEach(p => {
      const amount = Number(p.amount);
      if (p.status === 'Completed') {
        if (p.paymentMethod === 'Cash') cash += amount;
        if (p.paymentMethod === 'UPI') upi += amount;
        if (p.paymentMethod === 'Card') card += amount;
        if (p.paymentMethod === 'Wallet') wallet += amount;
      } else if (p.status === 'Pending') {
        pending += amount;
      } else if (p.status === 'Failed') {
        failed += amount;
      } else if (p.status === 'Refunded') {
        refunded += amount;
      }
    });

    return {
      cash, upi, card, wallet, pending, failed, refunded,
      total: cash + upi + card + wallet
    };
  }

  async getProductionSummary() {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const preparing = await Order.count({ 
      where: { 
        status: 'Pending',
        createdAt: { [Op.gte]: startOfDay }
      } 
    });
    const cooking = await Order.count({ 
      where: { 
        status: 'Confirmed',
        createdAt: { [Op.gte]: startOfDay }
      } 
    });
    const ready = await Order.count({ 
      where: { 
        status: 'Completed',
        createdAt: { [Op.gte]: startOfDay }
      } 
    });
    
    return { preparing, cooking, ready };
  }

  async getInventorySummary() {
    const products = await Product.findAll();
    let healthy = 0, low = 0, critical = 0, outOfStock = 0;
    
    products.forEach(p => {
      if (p.availableQuantity === 0) outOfStock++;
      else if (p.availableQuantity <= p.minimumStock / 2) critical++;
      else if (p.availableQuantity <= p.minimumStock) low++;
      else healthy++;
    });

    return { healthy, low, critical, outOfStock, total: products.length };
  }

  async getBusinessInsights() {
    return [
      "Masala Dosa is today's best-selling item.",
      "Tea sales increased by 18%.",
      "Cold Coffee demand decreased this week.",
      "Inventory suggests increasing Coffee Powder stock.",
      "Revenue is projected to increase by 12%."
    ];
  }

  async getActiveCombos() {
    const combos = await Combo.findAll({
      where: { status: 'Active' },
      include: [
        { model: Product, as: 'products', through: { attributes: [] } }
      ]
    });
    
    return combos.map(c => ({
      id: c.id,
      name: c.comboName,
      price: Number(c.price),
      originalPrice: c.originalPrice ? Number(c.originalPrice) : Number(c.price) * 1.2, 
      availableQuantity: c.availableQuantity || 50,
      products: c.products.map(p => ({ name: p.productName }))
    }));
  }
}

export default new DashboardService();
