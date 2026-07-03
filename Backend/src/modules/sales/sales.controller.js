import salesService from './sales.service.js';
import { successResponse } from '../../shared/utils/response.js';

class SalesController {
  getSalesSummary = async (req, res, next) => {
    try {
      const { filter, startDate, endDate } = req.query;
      const summary = await salesService.getSalesSummary(filter, startDate, endDate);
      successResponse(res, 200, 'Sales summary retrieved successfully', summary);
    } catch (error) {
      next(error);
    }
  };
}

export default new SalesController();
