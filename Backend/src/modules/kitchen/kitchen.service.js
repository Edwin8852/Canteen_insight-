import Product from '../product/product.model.js';
import KitchenAlert from './kitchenAlert.model.js';
import { Op } from 'sequelize';

class KitchenService {
  /**
   * Evaluate if a product needs an alert and emit events if necessary
   */
  async evaluateStockAlert(productId, reqApp) {
    const product = await Product.findByPk(productId);
    if (!product) return;

    let alertType = null;
    let priority = 'Low';

    if (product.preparedQuantity === 0) {
      alertType = 'Out of Stock';
      priority = 'Critical';
    } else if (product.preparedQuantity <= (product.minimumStock || product.minimumQuantity || 5)) {
      alertType = 'Low Stock';
      priority = product.preparedQuantity <= 2 ? 'High' : 'Medium';
    }

    if (alertType) {
      // Check if there is an active alert for this product
      let activeAlert = await KitchenAlert.findOne({
        where: {
          productId: product.id,
          status: 'Active',
          alertType: alertType // Only avoid duplicates of the exact same type
        }
      });

      if (!activeAlert) {
        // Resolve older active alerts of different types for this product
        await KitchenAlert.update(
          { status: 'Resolved' },
          { where: { productId: product.id, status: 'Active' } }
        );

        activeAlert = await KitchenAlert.create({
          productId: product.id,
          remainingQuantity: product.preparedQuantity,
          minimumQuantity: product.minimumStock || 5,
          alertType,
          message: `${product.productName} is ${alertType.toLowerCase()}`,
          priority
        });

        const alertData = await KitchenAlert.findByPk(activeAlert.id, {
          include: [{ model: Product, as: 'product', attributes: ['productName', 'image'] }]
        });

        // Emit real-time event to Admin and Staff
        if (reqApp) {
          const io = reqApp.get('io');
          if (io) {
            io.emit('kitchen_alert_created', alertData);
          }
        }
      }
    } else {
      // Resolve any active alerts since stock is normal
      await KitchenAlert.update(
        { status: 'Resolved' },
        { where: { productId: product.id, status: 'Active' } }
      );
    }
  }

  /**
   * Smart Kitchen Assistant - Analytics
   * Simulates AI predictions based on soldQuantity and preparedQuantity
   */
  async generateKitchenPredictions() {
    const products = await Product.findAll({
      where: {
        status: 'Active',
        preparedQuantity: { [Op.gt]: 0 }
      }
    });

    const predictions = products.map(product => {
      // Simulate sales velocity (sold per hour). In reality, this should query order history over the last few hours.
      // For this implementation, we use a basic heuristic based on total sold vs available.
      const salesVelocity = (product.soldQuantity || 1) / 24; // Dummy heuristic: avg per hour assuming 24h
      
      let minutesToEmpty = -1;
      let suggestion = '';
      let confidence = 0;

      if (salesVelocity > 0) {
        const hoursToEmpty = product.preparedQuantity / salesVelocity;
        minutesToEmpty = Math.round(hoursToEmpty * 60);

        if (minutesToEmpty < 60) {
          suggestion = `${product.productName} may run out in ${minutesToEmpty} minutes. Prepare ${Math.max(10, product.minimumStock * 3)} more.`;
          confidence = 90;
        } else if (minutesToEmpty < 120) {
          suggestion = `Demand for ${product.productName} is steady. Keep an eye on stock.`;
          confidence = 75;
        } else {
          suggestion = `${product.productName} is selling slowly. Delay next batch.`;
          confidence = 80;
        }
      } else {
         suggestion = `No recent sales data for ${product.productName}.`;
         confidence = 50;
      }

      return {
        productId: product.id,
        productName: product.productName,
        minutesToEmpty,
        suggestion,
        confidence
      };
    });

    return predictions.filter(p => p.minutesToEmpty > 0 && p.minutesToEmpty < 120).sort((a, b) => a.minutesToEmpty - b.minutesToEmpty);
  }
}

export const kitchenService = new KitchenService();
