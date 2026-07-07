import Notification from '../notification/notification.model.js';
import Order from './order.model.js';
import OrderItem from './orderItem.model.js';
import Product from '../product/product.model.js';
import Combo from '../combo/combo.model.js';
import InventoryTransaction from '../inventory/inventory.model.js';
import StockHistory from '../kitchen/stockHistory.model.js';
import tokenService from '../token/token.service.js';
import Token from '../token/token.model.js';
import { sequelize } from '../../config/db.js';
import { AppError } from '../../shared/middlewares/error.middleware.js';
import { TRANSACTION_TYPES } from '../../shared/constants/inventoryStatus.js';
import crypto from 'crypto';
import { ORDER_STATUS } from '../../shared/constants/orderStatus.js';

class OrderService {
  async createOrder(data, userId) {
    const transaction = await sequelize.transaction();
    try {
      let totalAmount = 0;
      const orderItemsData = [];
      const inventoryUpdates = [];

      // Calculate totals and verify stock
      for (const item of data.items) {
        if (item.productId) {
          const product = await Product.findByPk(item.productId, { transaction });
          if (!product) throw new AppError(`Product ${item.productId} not found`, 404);
          
          if (product.availableQuantity < item.quantity) {
            throw new AppError(`Insufficient stock for ${product.productName}`, 400);
          }

          const unitPrice = parseFloat(product.sellingPrice);
          const totalPrice = unitPrice * item.quantity;
          totalAmount += totalPrice;

          orderItemsData.push({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice,
            totalPrice
          });

          // Prepare inventory reduction
          inventoryUpdates.push({
            productId: item.productId,
            reduceQty: item.quantity,
            product
          });

        } else if (item.comboId) {
          const combo = await Combo.findByPk(item.comboId, {
            include: [{ model: Product, as: 'products' }],
            transaction
          });
          if (!combo) throw new AppError(`Combo ${item.comboId} not found`, 404);

          const unitPrice = parseFloat(combo.comboPrice);
          const totalPrice = unitPrice * item.quantity;
          totalAmount += totalPrice;

          orderItemsData.push({
            comboId: item.comboId,
            quantity: item.quantity,
            unitPrice,
            totalPrice
          });

          // Check stock for all products in this combo
          for (const product of combo.products) {
            const requiredQty = item.quantity;
            if (product.availableQuantity < requiredQty) {
              throw new AppError(`Insufficient stock for ${product.productName} inside combo`, 400);
            }
            inventoryUpdates.push({
              productId: product.id,
              reduceQty: requiredQty,
              product
            });
          }
        }
      }

      const taxAmount = data.taxAmount || 0;
      const discountAmount = data.discountAmount || 0;
      const netAmount = totalAmount + taxAmount - discountAmount;

      const orderNumber = 'ORD-' + crypto.randomBytes(4).toString('hex').toUpperCase();

      // Create Order
      const order = await Order.create({
        orderNumber,
        totalAmount,
        taxAmount,
        discountAmount,
        netAmount,
        createdBy: userId
      }, { transaction });
      
      console.log("Order Created:", order.id);

      // Create Order Items
      const formattedItems = orderItemsData.map(item => ({ ...item, orderId: order.id }));
      await OrderItem.bulkCreate(formattedItems, { transaction });

      // New Order Notification
      await Notification.create({
        title: 'New Order Received',
        message: `Order ${orderNumber} has been placed.`,
        type: 'NEW_ORDER',
        relatedId: order.id,
        relatedModule: 'orders',
        targetRole: 'Staff'
      }, { transaction });

      await transaction.commit();

      return this.getOrderById(order.id);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async acceptOrder(id) {
    const order = await Order.findByPk(id);
    if (!order) throw new AppError('Order not found', 404);
    
    if (order.status !== ORDER_STATUS.PENDING) {
      throw new AppError('Only pending orders can be accepted', 400);
    }

    order.status = ORDER_STATUS.ACCEPTED;
    await order.save();

    return order;
  }

  async rejectOrder(id) {
    const order = await Order.findByPk(id);
    if (!order) throw new AppError('Order not found', 404);
    
    if (order.status !== ORDER_STATUS.PENDING) {
      throw new AppError('Only pending orders can be rejected', 400);
    }

    order.status = ORDER_STATUS.REJECTED;
    await order.save();

    return order;
  }

  async assignChef(orderId, chefId) {
    const order = await Order.findByPk(orderId);
    if (!order) throw new AppError('Order not found', 404);

    if (order.status !== ORDER_STATUS.ACCEPTED && order.status !== ORDER_STATUS.CONFIRMED) {
      throw new AppError('Only accepted orders can be assigned to a chef', 400);
    }

    order.assignedChefId = chefId;
    await order.save();

    await Notification.create({
      title: 'New Order Assigned',
      message: `Order ${order.orderNumber} has been assigned to your kitchen.`,
      type: 'NEW_ORDER',
      relatedId: order.id,
      relatedModule: 'orders',
      targetRole: 'Chef'
    });

    return order;
  }

  async getAllOrders() {
    return await Order.findAll({
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [
            { model: Product, as: 'product', attributes: ['id', 'productName'] },
            { model: Combo, as: 'combo', attributes: ['id', 'comboName'] }
          ]
        }
      ],
      order: [['createdAt', 'DESC']]
    });
  }

  async getChefOrders(userId) {
    return await Order.findAll({
      where: { assignedChefId: userId },
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [
            { model: Product, as: 'product', attributes: ['id', 'productName'] },
            { model: Combo, as: 'combo', attributes: ['id', 'comboName'] }
          ]
        }
      ],
      order: [['createdAt', 'ASC']]
    });
  }

  async getOrderById(id) {
    const order = await Order.findByPk(id, {
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [
            { model: Product, as: 'product', attributes: ['id', 'productName'] },
            { model: Combo, as: 'combo', attributes: ['id', 'comboName'] }
          ]
        }
      ]
    });

    if (!order) {
      throw new AppError('Order not found', 404);
    }
    return order;
  }
  async updateOrderStatus(orderId, status) {
    const transaction = await sequelize.transaction();
    try {
      const order = await Order.findByPk(orderId, {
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
      if (!order) throw new AppError('Order not found', 404);

      if (status === 'Ready' || status === 'Completed' || status === 'Delivered') {
        await this._processOrderStock(order, transaction);
      }

      order.status = status;
      await order.save({ transaction });

      // Also update token status if applicable
      const token = await Token.findOne({ where: { orderId }, transaction });
      if (token) {
        let tokenStatus = token.status;
        if (status === 'Preparing') tokenStatus = 'Preparing';
        else if (status === 'Ready') tokenStatus = 'Ready';
        else if (status === 'Completed' || status === 'Delivered') tokenStatus = 'Delivered';
        
        await token.update({ status: tokenStatus }, { transaction });
      }

      await transaction.commit();

      // Notify customer
      await Notification.create({
        title: 'Order Status Update',
        message: `Your order is now ${status}.`,
        type: 'ORDER_UPDATE',
        relatedId: order.id,
        relatedModule: 'orders',
        targetRole: 'Customer'
      });

      return order;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async startPreparing(orderId, app) {
    const transaction = await sequelize.transaction();
    try {
      const order = await Order.findByPk(orderId, {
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

      if (!order) throw new AppError('Order not found', 404);
      if (order.status !== ORDER_STATUS.ACCEPTED && order.status !== ORDER_STATUS.CONFIRMED) {
        throw new AppError('Order must be Accepted to start preparing', 400);
      }

      // We only check if order can be prepared. Stock deduction happens on READY.
      // (Optionally could check if enough stock exists, but we skip deduction here)

      order.status = 'Preparing';
      order.startTime = new Date();
      await order.save({ transaction });

      // Notify via Socket.IO
      const io = app.get('io');
      if (io) io.emit('order_started', order);

      await transaction.commit();
      return order;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async _processOrderStock(order, transaction) {
    const existingHistory = await StockHistory.findOne({
      where: { orderToken: order.orderNumber },
      transaction
    });
    if (existingHistory) return;

    for (const item of order.items) {
      if (item.productId && item.product) {
        if (item.product.availableQuantity < item.quantity) {
          throw new AppError(`Insufficient stock for ${item.product.productName}`, 400);
        }
        item.product.availableQuantity -= item.quantity;
        item.product.preparedQuantity = (item.product.preparedQuantity || 0) + item.quantity;
        item.product.soldQuantity = (item.product.soldQuantity || 0) + item.quantity;
        await item.product.save({ transaction });

        await StockHistory.create({
          productId: item.productId,
          chefName: order.assignedChefId || 'System', // Could join User model for name, simplified for now
          orderToken: order.orderNumber,
          preparedQuantity: item.quantity,
          soldQuantity: item.quantity,
          remainingQuantity: item.product.availableQuantity,
          action: 'ORDER_COMPLETED'
        }, { transaction });
      } else if (item.comboId && item.combo) {
        for (const p of item.combo.products) {
          if (p.availableQuantity < item.quantity) {
            throw new AppError(`Insufficient stock for ${p.productName} in combo`, 400);
          }
          p.availableQuantity -= item.quantity;
          p.preparedQuantity = (p.preparedQuantity || 0) + item.quantity;
          p.soldQuantity = (p.soldQuantity || 0) + item.quantity;
          await p.save({ transaction });

          await StockHistory.create({
            productId: p.id,
            chefName: order.assignedChefId || 'System',
            orderToken: order.orderNumber,
            preparedQuantity: item.quantity,
            soldQuantity: item.quantity,
            remainingQuantity: p.availableQuantity,
            action: 'ORDER_COMPLETED'
          }, { transaction });
        }
      }
    }
  }

  async markReady(orderId, app) {
    const transaction = await sequelize.transaction();
    try {
      const order = await Order.findByPk(orderId, {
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
      if (!order) throw new AppError('Order not found', 404);

      if (order.status !== 'Preparing') {
         throw new AppError('Order must be Preparing to mark ready', 400);
      }

      await this._processOrderStock(order, transaction);

      order.status = 'Ready';
      await order.save({ transaction });

      await transaction.commit();

      const io = app.get('io');
      if (io) io.emit('order_ready', order);

      await Notification.create({
        title: 'Order Ready',
        message: `Order ${order.orderNumber} is ready for pickup/delivery.`,
        type: 'ORDER_UPDATE',
        relatedId: order.id,
        relatedModule: 'orders',
        targetRole: 'Staff'
      });

      return order;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async delayOrder(orderId, delayMinutes, app) {
    const order = await Order.findByPk(orderId);
    if (!order) throw new AppError('Order not found', 404);

    order.delayedTime += delayMinutes;
    await order.save();

    const io = app.get('io');
    if (io) io.emit('order_delayed', order);

    return order;
  }

  async pauseOrder(orderId, app) {
    const order = await Order.findByPk(orderId);
    if (!order) throw new AppError('Order not found', 404);

    order.isPaused = true;
    await order.save();

    const io = app.get('io');
    if (io) io.emit('order_paused', order);

    return order;
  }

  async resumeOrder(orderId, app) {
    const order = await Order.findByPk(orderId);
    if (!order) throw new AppError('Order not found', 404);

    order.isPaused = false;
    await order.save();

    const io = app.get('io');
    if (io) io.emit('order_resumed', order);

    return order;
  }
}

export default new OrderService();
