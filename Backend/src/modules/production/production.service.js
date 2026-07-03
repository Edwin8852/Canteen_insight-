import Production from './production.model.js';
import Product from '../product/product.model.js';
import { AppError } from '../../shared/middlewares/error.middleware.js';

class ProductionService {
  /**
   * Log or update daily production for a product
   */
  async logProduction(data, userId) {
    const product = await Product.findByPk(data.productId);
    if (!product) {
      throw new AppError('Product not found', 404);
    }

    const date = data.productionDate || new Date().toISOString().split('T')[0];

    // Check if production record exists for today for this product
    let production = await Production.findOne({
      where: {
        productId: data.productId,
        productionDate: date
      }
    });

    if (production) {
      // Update existing record
      const preparedQuantity = data.preparedQuantity !== undefined ? data.preparedQuantity : production.preparedQuantity;
      const soldQuantity = data.soldQuantity !== undefined ? data.soldQuantity : production.soldQuantity;
      const wasteQuantity = data.wasteQuantity !== undefined ? data.wasteQuantity : production.wasteQuantity;

      const remainingQuantity = preparedQuantity - soldQuantity - wasteQuantity;

      if (remainingQuantity < 0) {
        throw new AppError('Remaining quantity cannot be negative. Check your sold and waste quantities.', 400);
      }

      await production.update({
        preparedQuantity,
        soldQuantity,
        wasteQuantity,
        remainingQuantity,
        updatedBy: userId
      });

    } else {
      // Create new record
      const preparedQuantity = data.preparedQuantity || 0;
      const soldQuantity = data.soldQuantity || 0;
      const wasteQuantity = data.wasteQuantity || 0;

      const remainingQuantity = preparedQuantity - soldQuantity - wasteQuantity;

      if (remainingQuantity < 0) {
        throw new AppError('Remaining quantity cannot be negative. Check your sold and waste quantities.', 400);
      }

      production = await Production.create({
        productId: data.productId,
        productionDate: date,
        preparedQuantity,
        soldQuantity,
        wasteQuantity,
        remainingQuantity,
        createdBy: userId,
        updatedBy: userId
      });
    }

    return production;
  }

  async getProductionByDate(date) {
    const targetDate = date || new Date().toISOString().split('T')[0];
    return await Production.findAll({
      where: { productionDate: targetDate },
      include: [
        { model: Product, as: 'product', attributes: ['id', 'productName', 'unit'] }
      ],
      order: [['createdAt', 'DESC']]
    });
  }

  async getProductionHistoryByProduct(productId) {
    return await Production.findAll({
      where: { productId },
      order: [['productionDate', 'DESC']]
    });
  }
}

export default new ProductionService();
