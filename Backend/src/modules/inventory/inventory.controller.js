import inventoryService from './inventory.service.js';
import { successResponse } from '../../shared/utils/response.js';

class InventoryController {
  processTransaction = async (req, res, next) => {
    try {
      const transaction = await inventoryService.processTransaction(req.body, req.user.id);
      successResponse(res, 201, 'Inventory transaction processed successfully', transaction);
    } catch (error) {
      next(error);
    }
  };

  getStockHistory = async (req, res, next) => {
    try {
      const { productId } = req.query;
      const history = await inventoryService.getStockHistory(productId);
      successResponse(res, 200, 'Stock history retrieved successfully', history);
    } catch (error) {
      next(error);
    }
  };

  getLowStockProducts = async (req, res, next) => {
    try {
      const products = await inventoryService.getLowStockProducts();
      successResponse(res, 200, 'Low stock products retrieved successfully', products);
    } catch (error) {
      next(error);
    }
  };
}

export default new InventoryController();
