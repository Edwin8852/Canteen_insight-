import InventoryTransaction from './inventory.model.js';
import Product from '../product/product.model.js';
import User from '../auth/auth.model.js';
import { sequelize } from '../../config/db.js';
import { AppError } from '../../shared/middlewares/error.middleware.js';
import { TRANSACTION_TYPES } from '../../shared/constants/inventoryStatus.js';

class InventoryService {
  async processTransaction(data, userId) {
    const transaction = await sequelize.transaction();
    try {
      const product = await Product.findByPk(data.productId, { transaction });
      if (!product) {
        throw new AppError('Product not found', 404);
      }

      let newQuantity = product.availableQuantity;
      
      if (data.transactionType === TRANSACTION_TYPES.IN) {
        newQuantity += data.quantity;
      } else if (data.transactionType === TRANSACTION_TYPES.OUT) {
        if (newQuantity < data.quantity) {
          throw new AppError(`Insufficient stock. Only ${newQuantity} ${product.unit} left.`, 400);
        }
        newQuantity -= data.quantity;
      } else if (data.transactionType === TRANSACTION_TYPES.ADJUSTMENT) {
        // For adjustment, we assume the quantity provided is the actual exact physical stock available
        newQuantity = data.quantity; 
      }

      // Update product available quantity
      await product.update({ availableQuantity: newQuantity }, { transaction });

      // Create history record
      const inventoryTx = await InventoryTransaction.create({
        ...data,
        updatedBy: userId
      }, { transaction });

      await transaction.commit();

      // Check for low stock alert
      if (newQuantity <= product.minimumStock) {
        console.warn(`[LOW STOCK ALERT] Product: ${product.productName} | Current Stock: ${newQuantity} | Min Stock: ${product.minimumStock}`);
        // In Phase 14 (Notification), we will generate an actual notification here
      }

      return inventoryTx;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async getStockHistory(productId) {
    const whereClause = productId ? { productId } : {};
    return await InventoryTransaction.findAll({
      where: whereClause,
      include: [
        { model: Product, as: 'product', attributes: ['id', 'productName', 'unit'] },
        { model: User, as: 'updater', attributes: ['id', 'name'] }
      ],
      order: [['createdAt', 'DESC']]
    });
  }

  async getLowStockProducts() {
    const products = await Product.findAll({
      attributes: ['id', 'productName', 'availableQuantity', 'minimumStock', 'unit']
    });
    
    return products.filter(p => p.availableQuantity <= p.minimumStock);
  }
}

export default new InventoryService();
