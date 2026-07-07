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

  getStaffDashboard = async (req, res, next) => {
    try {
      const stats = await dashboardService.getStaffDashboardStats();
      successResponse(res, 200, 'Staff dashboard stats retrieved successfully', stats);
    } catch (error) {
      next(error);
    }
  };

  getWeeklySales = async (req, res, next) => {
    try {
      const data = await dashboardService.getWeeklySales();
      successResponse(res, 200, 'Weekly sales retrieved successfully', data);
    } catch (error) {
      next(error);
    }
  };

  getRecentOrders = async (req, res, next) => {
    try {
      const data = await dashboardService.getRecentOrders();
      successResponse(res, 200, 'Recent orders retrieved successfully', data);
    } catch (error) {
      next(error);
    }
  };

  getAlerts = async (req, res, next) => {
    try {
      const data = await dashboardService.getAlerts();
      successResponse(res, 200, 'Alerts retrieved successfully', data);
    } catch (error) {
      next(error);
    }
  };

  getNotifications = async (req, res, next) => {
    try {
      const data = await dashboardService.getNotifications();
      successResponse(res, 200, 'Notifications retrieved successfully', data);
    } catch (error) {
      next(error);
    }
  };

  getTopProducts = async (req, res, next) => {
    try {
      const data = await dashboardService.getTopProducts();
      successResponse(res, 200, 'Top products retrieved successfully', data);
    } catch (error) {
      next(error);
    }
  };

  getTopCategories = async (req, res, next) => {
    try {
      const data = await dashboardService.getTopCategories();
      successResponse(res, 200, 'Top categories retrieved successfully', data);
    } catch (error) {
      next(error);
    }
  };

  getPaymentSummary = async (req, res, next) => {
    try {
      const data = await dashboardService.getPaymentSummary();
      successResponse(res, 200, 'Payment summary retrieved successfully', data);
    } catch (error) {
      next(error);
    }
  };

  getProductionSummary = async (req, res, next) => {
    try {
      const data = await dashboardService.getProductionSummary();
      successResponse(res, 200, 'Production summary retrieved successfully', data);
    } catch (error) {
      next(error);
    }
  };

  getInventorySummary = async (req, res, next) => {
    try {
      const data = await dashboardService.getInventorySummary();
      successResponse(res, 200, 'Inventory summary retrieved successfully', data);
    } catch (error) {
      next(error);
    }
  };

  getBusinessInsights = async (req, res, next) => {
    try {
      const data = await dashboardService.getBusinessInsights();
      successResponse(res, 200, 'Business insights retrieved successfully', data);
    } catch (error) {
      next(error);
    }
  };

  getActiveCombos = async (req, res, next) => {
    try {
      const data = await dashboardService.getActiveCombos();
      successResponse(res, 200, 'Active combos retrieved successfully', data);
    } catch (error) {
      next(error);
    }
  };
}

export default new DashboardController();
