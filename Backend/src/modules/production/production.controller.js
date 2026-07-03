import productionService from './production.service.js';
import { successResponse } from '../../shared/utils/response.js';

class ProductionController {
  logProduction = async (req, res, next) => {
    try {
      const production = await productionService.logProduction(req.body, req.user.id);
      successResponse(res, 201, 'Production logged successfully', production);
    } catch (error) {
      next(error);
    }
  };

  getProductionByDate = async (req, res, next) => {
    try {
      const { date } = req.query;
      const records = await productionService.getProductionByDate(date);
      successResponse(res, 200, 'Production records retrieved successfully', records);
    } catch (error) {
      next(error);
    }
  };

  getProductionHistoryByProduct = async (req, res, next) => {
    try {
      const { productId } = req.params;
      const history = await productionService.getProductionHistoryByProduct(productId);
      successResponse(res, 200, 'Production history retrieved successfully', history);
    } catch (error) {
      next(error);
    }
  };
}

export default new ProductionController();
