import Payment from './payment.model.js';
import Order from '../order/order.model.js';
import OrderItem from '../order/orderItem.model.js';
import Product from '../product/product.model.js';
import Combo from '../combo/combo.model.js';
import InventoryTransaction from '../inventory/inventory.model.js';
import Notification from '../notification/notification.model.js';
import tokenService from '../token/token.service.js';
import { AppError } from '../../shared/middlewares/error.middleware.js';
import { sequelize } from '../../config/db.js';
import { ORDER_STATUS } from '../../shared/constants/orderStatus.js';
import { TRANSACTION_TYPES } from '../../shared/constants/inventoryStatus.js';

class PaymentService {
  async processPayment(data, userId) {
    const transaction = await sequelize.transaction();
    try {
      const order = await Order.findByPk(data.orderId, {
        include: [
          {
            model: OrderItem,
            as: 'items',
            include: [
              { model: Product, as: 'product' },
              { model: Combo, as: 'combo', include: [{ model: Product, as: 'products' }] }
            ]
          }
        ],
        transaction 
      });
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
        // Trigger Token & Inventory Logic
        await order.update({ status: ORDER_STATUS.PENDING }, { transaction }); // Kept pending so Staff can accept it

        // Generate Token
        const token = await tokenService.generateToken(order.id, transaction);
        
        // Inventory Updates Calculation
        const inventoryUpdates = [];
        for (const item of order.items) {
          if (item.productId && item.product) {
            inventoryUpdates.push({ productId: item.productId, reduceQty: item.quantity, product: item.product });
          } else if (item.comboId && item.combo) {
            for (const p of item.combo.products) {
              inventoryUpdates.push({ productId: p.id, reduceQty: item.quantity, product: p });
            }
          }
        }

        const consolidatedInventory = {};
        for (const update of inventoryUpdates) {
          if (!consolidatedInventory[update.productId]) {
            consolidatedInventory[update.productId] = { qty: 0, product: update.product };
          }
          consolidatedInventory[update.productId].qty += update.reduceQty;
        }

        for (const key in consolidatedInventory) {
          const { qty, product } = consolidatedInventory[key];
          
          if (product.availableQuantity < qty) {
            throw new AppError(`Insufficient stock for ${product.productName}`, 400);
          }

          const newQty = product.availableQuantity - qty;
          await product.update({ availableQuantity: newQty }, { transaction });

          await InventoryTransaction.create({
            productId: product.id,
            transactionType: TRANSACTION_TYPES.OUT,
            quantity: qty,
            remarks: `Order Paid: ${order.orderNumber}`,
            updatedBy: userId
          }, { transaction });

          // Low stock notification
          if (newQty <= product.minimumStock) {
            await Notification.create({
              title: 'Low Stock Alert',
              message: `${product.productName} is low on stock (${newQty} left).`,
              type: 'LOW_STOCK',
              relatedId: product.id,
              relatedModule: 'inventory',
              targetRole: 'Admin'
            }, { transaction });
          }
        }

        // Notification for token generated
        await Notification.create({
          title: 'Order Paid & Token Generated',
          message: `Token #${token.tokenNumber} generated for Order ${order.orderNumber}. Ready for Chef Assignment.`,
          type: 'PAYMENT',
          relatedId: order.id,
          relatedModule: 'orders',
          targetRole: 'Staff'
        }, { transaction });

      } else if (data.status === 'Failed') {
        await Notification.create({
          title: 'Payment Failed',
          message: `Payment of ₹${order.netAmount} failed for Order ${order.orderNumber}.`,
          type: 'PAYMENT',
          relatedId: payment.id,
          relatedModule: 'payments',
          targetRole: 'Admin'
        }, { transaction });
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
