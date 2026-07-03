import dashboardService from './dashboard.service.js';
import { successResponse } from '../../shared/utils/response.js';

class DashboardController {
  getStats = async (req, res, next) => {
    try {
      const stats = await dashboardService.getDashboardStats();
      successResponse(res, 200, 'Dashboard stats retrieved successfully', stats);
    } catch (error) {
      next(error);
    }
  };
}

export default new DashboardController();
