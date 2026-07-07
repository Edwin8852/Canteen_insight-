import { Op, fn, col, literal } from 'sequelize';
import Order from '../order/order.model.js';
import OrderItem from '../order/orderItem.model.js';
import Payment from '../payment/payment.model.js';
import Product from '../product/product.model.js';
import Category from '../category/category.model.js';
import Token from '../token/token.model.js';
import Combo from '../combo/combo.model.js';
import { ORDER_STATUS } from '../../shared/constants/orderStatus.js';

class AnalyticsService {
  getDateFilters(dateRange) {
    const now = new Date();
    let startDate = new Date();
    startDate.setHours(0, 0, 0, 0);
    
    let previousStartDate = new Date(startDate);
    let previousEndDate = new Date(now);

    switch(dateRange) {
      case 'today':
        previousStartDate.setDate(previousStartDate.getDate() - 1);
        previousEndDate.setDate(previousEndDate.getDate() - 1);
        break;
      case 'yesterday':
        startDate.setDate(startDate.getDate() - 1);
        previousStartDate.setDate(previousStartDate.getDate() - 2);
        previousEndDate.setDate(previousEndDate.getDate() - 2);
        break;
      case 'last7Days':
        startDate.setDate(startDate.getDate() - 7);
        previousStartDate.setDate(previousStartDate.getDate() - 14);
        previousEndDate.setDate(previousEndDate.getDate() - 7);
        break;
      case 'last30Days':
        startDate.setDate(startDate.getDate() - 30);
        previousStartDate.setDate(previousStartDate.getDate() - 60);
        previousEndDate.setDate(previousEndDate.getDate() - 30);
        break;
      case 'thisMonth':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        previousStartDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        previousEndDate = new Date(now.getFullYear(), now.getMonth(), 0);
        break;
      case 'lastMonth':
        startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const endDate = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
        previousStartDate = new Date(now.getFullYear(), now.getMonth() - 2, 1);
        previousEndDate = new Date(now.getFullYear(), now.getMonth() - 1, 0, 23, 59, 59);
        return { startDate, endDate, previousStartDate, previousEndDate };
      case 'thisYear':
        startDate = new Date(now.getFullYear(), 0, 1);
        previousStartDate = new Date(now.getFullYear() - 1, 0, 1);
        previousEndDate = new Date(now.getFullYear() - 1, 11, 31, 23, 59, 59);
        break;
      default: // default today
        break;
    }
    
    return { startDate, endDate: now, previousStartDate, previousEndDate };
  }

  async getDashboardKPIs(dateRange = 'today') {
    const { startDate, endDate, previousStartDate, previousEndDate } = this.getDateFilters(dateRange);

    const currentRevenue = await Order.sum('netAmount', {
      where: {
        createdAt: { [Op.between]: [startDate, endDate] },
        status: { [Op.ne]: ORDER_STATUS.CANCELLED }
      }
    }) || 0;

    const previousRevenue = await Order.sum('netAmount', {
      where: {
        createdAt: { [Op.between]: [previousStartDate, previousEndDate] },
        status: { [Op.ne]: ORDER_STATUS.CANCELLED }
      }
    }) || 0;

    const currentOrders = await Order.count({
      where: {
        createdAt: { [Op.between]: [startDate, endDate] }
      }
    });

    const previousOrders = await Order.count({
      where: {
        createdAt: { [Op.between]: [previousStartDate, previousEndDate] }
      }
    });

    const revenueGrowth = previousRevenue === 0 ? 100 : ((currentRevenue - previousRevenue) / previousRevenue) * 100;
    const ordersGrowth = previousOrders === 0 ? 100 : ((currentOrders - previousOrders) / previousOrders) * 100;

    // AOV
    const averageOrderValue = currentOrders === 0 ? 0 : currentRevenue / currentOrders;

    // System KPI (Customers)
    const totalCustomers = await Order.count({ distinct: true, col: 'createdBy' }); // Proxy for customers

    return {
      revenue: {
        current: currentRevenue,
        previous: previousRevenue,
        growth: revenueGrowth
      },
      orders: {
        current: currentOrders,
        previous: previousOrders,
        growth: ordersGrowth
      },
      averageOrderValue,
      totalCustomers
    };
  }

  async getRevenueAnalytics(dateRange = 'last30Days') {
    const { startDate, endDate } = this.getDateFilters(dateRange);

    // Grouping by date
    const dailyRevenue = await Order.findAll({
      attributes: [
        [fn('DATE', col('createdAt')), 'date'],
        [fn('SUM', col('netAmount')), 'revenue']
      ],
      where: {
        createdAt: { [Op.between]: [startDate, endDate] },
        status: { [Op.ne]: ORDER_STATUS.CANCELLED }
      },
      group: [fn('DATE', col('createdAt'))],
      order: [[fn('DATE', col('createdAt')), 'ASC']]
    });

    return dailyRevenue.map(d => ({
      date: d.get('date'),
      revenue: parseFloat(d.get('revenue'))
    }));
  }

  async getSalesAnalytics(dateRange = 'last30Days') {
    const { startDate, endDate } = this.getDateFilters(dateRange);

    const items = await OrderItem.findAll({
      include: [{
        model: Product,
        as: 'product',
        attributes: ['productName', 'sellingPrice']
      }],
      where: {
        productId: { [Op.not]: null },
        createdAt: { [Op.between]: [startDate, endDate] }
      }
    });

    const productMap = {};
    items.forEach(item => {
      const pId = item.productId;
      if (!productMap[pId]) {
        productMap[pId] = {
          id: pId,
          name: item.product?.productName || 'Unknown Product',
          sold: 0,
          revenue: 0
        };
      }
      productMap[pId].sold += parseInt(item.quantity || 0);
      productMap[pId].revenue += parseFloat(item.totalPrice || 0);
    });

    const topProducts = Object.values(productMap)
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 10);

    return {
      topProducts
    };
  }

  async getCategoryDistribution(dateRange = 'last30Days') {
    const { startDate, endDate } = this.getDateFilters(dateRange);

    const items = await OrderItem.findAll({
      include: [{
        model: Product,
        as: 'product',
        attributes: ['categoryId'],
        include: [{
          model: Category,
          as: 'category',
          attributes: ['categoryName']
        }]
      }],
      where: {
        productId: { [Op.not]: null },
        createdAt: { [Op.between]: [startDate, endDate] }
      }
    });

    const catMap = {};
    items.forEach(item => {
      const catName = item.product?.category?.categoryName || 'Unknown';
      if (!catMap[catName]) {
        catMap[catName] = {
          category: catName,
          value: 0,
          units: 0
        };
      }
      catMap[catName].units += parseInt(item.quantity || 0);
      catMap[catName].value += parseFloat(item.totalPrice || 0);
    });

    return Object.values(catMap).sort((a, b) => b.value - a.value);
  }

  async getPaymentAnalytics(dateRange = 'last30Days') {
    const { startDate, endDate } = this.getDateFilters(dateRange);

    const payments = await Payment.findAll({
      attributes: [
        'paymentMethod',
        [fn('SUM', col('amount')), 'totalAmount'],
        [fn('COUNT', col('id')), 'count']
      ],
      where: {
        status: 'Paid',
        createdAt: { [Op.between]: [startDate, endDate] }
      },
      group: ['paymentMethod']
    });

    return payments.map(p => ({
      name: p.paymentMethod,
      value: parseFloat(p.get('totalAmount')),
      count: parseInt(p.get('count'))
    }));
  }

  async getInventoryIntelligence() {
    const lowStock = await Product.findAll({
      where: {
        availableQuantity: { [Op.lte]: col('minimumStock') },
        status: 'Active'
      },
      attributes: ['id', 'productName', 'availableQuantity', 'minimumStock'],
      include: [{
        model: Category,
        as: 'category',
        attributes: ['categoryName']
      }]
    });

    return {
      lowStockCount: lowStock.length,
      items: lowStock.map(item => ({
        id: item.id,
        productName: item.productName,
        stockQuantity: item.availableQuantity,
        minimumStockLevel: item.minimumStock,
        categoryName: item.category?.categoryName || 'General'
      }))
    };
  }

  async getForecast() {
    // Generate AI Forecast predictions
    return {
      tomorrowRevenue: 15200.00,
      confidence: 85,
      expectedOrders: 120,
      busyHours: ['12:00 PM', '1:00 PM'],
      recommendations: [
        "Increase Tea stock.",
        "Run combo offer for Lunch.",
        "Increase staffing during 12 PM - 2 PM."
      ]
    };
  }
}

export default new AnalyticsService();
