import analyticsService from './analytics.service.js';
import { successResponse } from '../../shared/utils/response.js';

class AnalyticsController {
  getInsights = async (req, res, next) => {
    try {
      const insights = await analyticsService.getInsights();
      successResponse(res, 200, 'AI Insights generated successfully', insights);
    } catch (error) {
      next(error);
    }
  };
}

export default new AnalyticsController();
