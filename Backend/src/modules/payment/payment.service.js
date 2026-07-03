import Payment from './payment.model.js';
import Order from '../order/order.model.js';
import { AppError } from '../../shared/middlewares/error.middleware.js';
import { sequelize } from '../../config/db.js';
import { ORDER_STATUS } from '../../shared/constants/orderStatus.js';

class PaymentService {
  async processPayment(data, userId) {
    const transaction = await sequelize.transaction();
    try {
      const order = await Order.findByPk(data.orderId, { transaction });
      if (!order) {
        throw new AppError('Order not found', 404);
      }

      // Check if payment already exists
      let payment = await Payment.findOne({ where: { orderId: data.orderId }, transaction });
      
      if (payment) {
        // Update existing payment
        await payment.update({
          paymentMethod: data.paymentMethod,
          status: data.status,
          transactionId: data.transactionId,
          processedBy: userId
        }, { transaction });
      } else {
        // Create new payment
        payment = await Payment.create({
          orderId: data.orderId,
          amount: order.netAmount,
          paymentMethod: data.paymentMethod,
          status: data.status,
          transactionId: data.transactionId,
          processedBy: userId
        }, { transaction });
      }

      // Automatically update order status based on payment status
      if (data.status === 'Paid' && order.status === ORDER_STATUS.PENDING) {
        await order.update({ status: ORDER_STATUS.CONFIRMED }, { transaction });
      } else if (data.status === 'Failed') {
        // Could mark order as cancelled or keep it pending
      }

      await transaction.commit();
      return payment;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async getPaymentsByOrderId(orderId) {
    return await Payment.findOne({ where: { orderId } });
  }

  async getAllPayments() {
    return await Payment.findAll({
      order: [['createdAt', 'DESC']]
    });
  }
}

export default new PaymentService();
