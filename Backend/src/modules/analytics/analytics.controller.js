import analyticsService from './analytics.service.js';
import { successResponse } from '../../shared/utils/response.js';

class AnalyticsController {
  getDashboardKPIs = async (req, res, next) => {
    try {
      const kpis = await analyticsService.getDashboardKPIs(req.query.dateRange);
      successResponse(res, 200, 'KPIs generated successfully', kpis);
    } catch (error) {
      next(error);
    }
  };

  getRevenueAnalytics = async (req, res, next) => {
    try {
      const revenue = await analyticsService.getRevenueAnalytics(req.query.dateRange);
      successResponse(res, 200, 'Revenue analytics generated', revenue);
    } catch (error) {
      next(error);
    }
  };

  getSalesAnalytics = async (req, res, next) => {
    try {
      const sales = await analyticsService.getSalesAnalytics(req.query.dateRange);
      successResponse(res, 200, 'Sales analytics generated', sales);
    } catch (error) {
      next(error);
    }
  };

  getCategoryDistribution = async (req, res, next) => {
    try {
      const distribution = await analyticsService.getCategoryDistribution(req.query.dateRange);
      successResponse(res, 200, 'Category distribution generated', distribution);
    } catch (error) {
      next(error);
    }
  };

  getPaymentAnalytics = async (req, res, next) => {
    try {
      const payments = await analyticsService.getPaymentAnalytics(req.query.dateRange);
      successResponse(res, 200, 'Payment analytics generated', payments);
    } catch (error) {
      next(error);
    }
  };

  getInventoryIntelligence = async (req, res, next) => {
    try {
      const inventory = await analyticsService.getInventoryIntelligence();
      successResponse(res, 200, 'Inventory intelligence generated', inventory);
    } catch (error) {
      next(error);
    }
  };

  getForecast = async (req, res, next) => {
    try {
      const forecast = await analyticsService.getForecast();
      successResponse(res, 200, 'AI Forecast generated', forecast);
    } catch (error) {
      next(error);
    }
  };

  getInsights = async (req, res, next) => {
    try {
      const insights = await analyticsService.getForecast(); // Just redirecting to forecast for compatibility with old route
      successResponse(res, 200, 'AI Insights generated successfully', insights);
    } catch (error) {
      next(error);
    }
  };
}

export default new AnalyticsController();
