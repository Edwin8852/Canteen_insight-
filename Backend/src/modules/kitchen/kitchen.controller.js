import { kitchenService } from './kitchen.service.js';
import Product from '../product/product.model.js';
import KitchenAlert from './kitchenAlert.model.js';
import Category from '../category/category.model.js';
import StockHistory from './stockHistory.model.js';

export const getKitchenStock = async (req, res) => {
  try {
    const products = await Product.findAll({
      where: { status: 'Active' },
      include: [{ model: Category, as: 'category', attributes: ['categoryName'] }],
      order: [['productName', 'ASC']]
    });

    const stock = products.map(product => {
      let status = 'Normal';
      const minQty = product.minimumStock || 5;
      if (product.availableQuantity === 0) status = 'Out of Stock';
      else if (product.availableQuantity <= minQty * 0.2) status = 'Critical';
      else if (product.availableQuantity <= minQty) status = 'Low Stock';

      return {
        ...product.toJSON(),
        kitchenStatus: status
      };
    });

    res.status(200).json({ success: true, data: stock });
  } catch (error) {
    console.error('Error fetching kitchen stock:', error);
    res.status(500).json({ success: false, message: 'Server error fetching stock' });
  }
};

export const updateKitchenStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { preparedQuantity } = req.body;

    const product = await Product.findByPk(id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    const diff = preparedQuantity - (product.preparedQuantity || 0);
    product.preparedQuantity = preparedQuantity;
    product.availableQuantity = Math.max(0, (product.availableQuantity || 0) + diff);
    product.lastPreparedTime = new Date();
    await product.save();

    // Trigger AI evaluation and alerts
    await kitchenService.evaluateStockAlert(product.id, req.app);

    // Broadcast stock update to kitchen dashboard
    const io = req.app.get('io');
    if (io) {
      io.emit('kitchen_stock_updated', product);
    }

    res.status(200).json({ success: true, message: 'Stock updated successfully', data: product });
  } catch (error) {
    console.error('Error updating kitchen stock:', error);
    res.status(500).json({ success: false, message: 'Server error updating stock' });
  }
};

export const createKitchenAlert = async (req, res) => {
  try {
    const { productId, alertType, message, priority } = req.body;
    
    const product = await Product.findByPk(productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    const alert = await KitchenAlert.create({
      productId,
      chefId: req.user?.chefProfile?.id || null, // Assuming req.user is set by auth middleware
      remainingQuantity: product.preparedQuantity,
      minimumQuantity: product.minimumStock || 5,
      alertType,
      message,
      priority
    });

    const alertData = await KitchenAlert.findByPk(alert.id, {
      include: [{ model: Product, as: 'product', attributes: ['productName', 'image'] }]
    });

    const io = req.app.get('io');
    if (io) {
      io.emit('kitchen_alert_created', alertData);
    }

    res.status(201).json({ success: true, data: alertData });
  } catch (error) {
    console.error('Error creating kitchen alert:', error);
    res.status(500).json({ success: false, message: 'Server error creating alert' });
  }
};

export const getKitchenAlerts = async (req, res) => {
  try {
    const alerts = await KitchenAlert.findAll({
      where: { status: 'Active' },
      include: [{ model: Product, as: 'product', attributes: ['productName', 'image'] }],
      order: [['priority', 'ASC'], ['createdAt', 'DESC']]
    });
    res.status(200).json({ success: true, data: alerts });
  } catch (error) {
    console.error('Error fetching alerts:', error);
    res.status(500).json({ success: false, message: 'Server error fetching alerts' });
  }
};

export const resolveKitchenAlert = async (req, res) => {
  try {
    const { id } = req.params;
    const alert = await KitchenAlert.findByPk(id);
    
    if (!alert) return res.status(404).json({ success: false, message: 'Alert not found' });

    alert.status = 'Resolved';
    await alert.save();

    const io = req.app.get('io');
    if (io) {
      io.emit('kitchen_alert_resolved', alert.id);
    }

    res.status(200).json({ success: true, message: 'Alert resolved successfully' });
  } catch (error) {
    console.error('Error resolving alert:', error);
    res.status(500).json({ success: false, message: 'Server error resolving alert' });
  }
};

export const getKitchenPredictions = async (req, res) => {
  try {
    const predictions = await kitchenService.generateKitchenPredictions();
    res.status(200).json({ success: true, data: predictions });
  } catch (error) {
    console.error('Error fetching predictions:', error);
    res.status(500).json({ success: false, message: 'Server error fetching predictions' });
  }
};

export const getKitchenStockHistory = async (req, res) => {
  try {
    const history = await StockHistory.findAll({
      include: [{ model: Product, as: 'product', attributes: ['productName', 'image'] }],
      order: [['createdAt', 'DESC']],
      limit: 100
    });
    res.status(200).json({ success: true, data: history });
  } catch (error) {
    console.error('Error fetching stock history:', error);
    res.status(500).json({ success: false, message: 'Server error fetching stock history' });
  }
};

export const getKitchenDashboard = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const products = await Product.findAll({ where: { status: 'Active' } });
    
    let totalProducts = products.length;
    let availableStock = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;

    products.forEach(p => {
      availableStock += (p.availableQuantity || 0);
      const minQty = p.minimumStock || 5;
      if (p.availableQuantity === 0) outOfStockCount++;
      else if (p.availableQuantity <= minQty) lowStockCount++;
    });

    const { Op } = await import('sequelize');
    const todaysHistory = await StockHistory.findAll({
      where: {
        createdAt: { [Op.gte]: today }
      }
    });

    let preparedToday = 0;
    let soldToday = 0;
    todaysHistory.forEach(h => {
      preparedToday += (h.preparedQuantity || 0);
      soldToday += (h.soldQuantity || 0);
    });

    res.status(200).json({
      success: true,
      data: {
        totalProducts,
        availableStock,
        preparedToday,
        soldToday,
        lowStockCount,
        outOfStockCount
      }
    });
  } catch (error) {
    console.error('Error fetching kitchen dashboard:', error);
    res.status(500).json({ success: false, message: 'Server error fetching kitchen dashboard' });
  }
};
