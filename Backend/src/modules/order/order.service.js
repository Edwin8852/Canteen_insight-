import Order from './order.model.js';
import OrderItem from './orderItem.model.js';
import Product from '../product/product.model.js';
import Combo from '../combo/combo.model.js';
import InventoryTransaction from '../inventory/inventory.model.js';
import tokenService from '../token/token.service.js';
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

      // Generate Token
      const token = await tokenService.generateToken(order.id, transaction);
      console.log("Token Generated:", token.tokenNumber);

      // Reduce Inventory
      // Consolidate inventory updates in case same product appears multiple times
      const consolidatedInventory = {};
      for (const update of inventoryUpdates) {
        if (!consolidatedInventory[update.productId]) {
          consolidatedInventory[update.productId] = {
            qty: 0,
            product: update.product
          };
        }
        consolidatedInventory[update.productId].qty += update.reduceQty;
      }

      for (const key in consolidatedInventory) {
        const { qty, product } = consolidatedInventory[key];
        
        // Final stock check in case multiple items asked for same product
        if (product.availableQuantity < qty) {
          throw new AppError(`Insufficient total stock for ${product.productName}`, 400);
        }

        const newQty = product.availableQuantity - qty;
        await product.update({ availableQuantity: newQty }, { transaction });

        await InventoryTransaction.create({
          productId: product.id,
          transactionType: TRANSACTION_TYPES.OUT,
          quantity: qty,
          remarks: `Order Confirmed: ${orderNumber}`,
          updatedBy: userId
        }, { transaction });
      }

      await transaction.commit();

      return this.getOrderById(order.id);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async getAllOrders() {
    return await Order.findAll({
      order: [['createdAt', 'DESC']]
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
}

export default new OrderService();
