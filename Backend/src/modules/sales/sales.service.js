import Order from '../order/order.model.js';
import Payment from '../payment/payment.model.js';
import { sequelize } from '../../config/db.js';
import { Op } from 'sequelize';
import { PAYMENT_STATUS } from '../../shared/constants/paymentStatus.js';

class SalesService {
  /**
   * Helper to get start and end dates based on filter type
   */
  getDateRange(filter, customStartDate, customEndDate) {
    const now = new Date();
    let startDate, endDate;

    if (filter === 'daily') {
      startDate = new Date(now.setHours(0, 0, 0, 0));
      endDate = new Date(now.setHours(23, 59, 59, 999));
    } else if (filter === 'monthly') {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    } else if (filter === 'yearly') {
      startDate = new Date(now.getFullYear(), 0, 1);
      endDate = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
    } else if (filter === 'custom' && customStartDate && customEndDate) {
      startDate = new Date(customStartDate);
      endDate = new Date(customEndDate);
      endDate.setHours(23, 59, 59, 999);
    } else {
      // Default to daily
      startDate = new Date(now.setHours(0, 0, 0, 0));
      endDate = new Date(now.setHours(23, 59, 59, 999));
    }

    return { startDate, endDate };
  }

  async getSalesSummary(filter, customStartDate, customEndDate) {
    const { startDate, endDate } = this.getDateRange(filter, customStartDate, customEndDate);

    const whereClause = {
      createdAt: {
        [Op.between]: [startDate, endDate]
      },
      status: PAYMENT_STATUS.PAID
    };

    // Calculate Total Revenue and Total Orders (Payments)
    const summary = await Payment.findOne({
      where: whereClause,
      attributes: [
        [sequelize.fn('SUM', sequelize.col('amount')), 'totalRevenue'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'totalOrders']
      ]
    });

    // Calculate Payment Methods Breakdown
    const methodBreakdown = await Payment.findAll({
      where: whereClause,
      attributes: [
        'paymentMethod',
        [sequelize.fn('SUM', sequelize.col('amount')), 'amount'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['paymentMethod']
    });

    return {
      period: { startDate, endDate },
      totalRevenue: summary.dataValues.totalRevenue || 0,
      totalOrders: summary.dataValues.totalOrders || 0,
      paymentMethodsBreakdown: methodBreakdown
    };
  }
}

export default new SalesService();
