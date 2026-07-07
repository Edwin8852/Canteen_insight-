import { Router } from 'express';
import dashboardController from './dashboard.controller.js';
import { protect } from '../../shared/middlewares/auth.middleware.js';

const router = Router();

router.use(protect);

router.get('/stats', dashboardController.getStats);
router.get('/staff', dashboardController.getStaffDashboard);
router.get('/weekly-sales', dashboardController.getWeeklySales);
router.get('/recent-orders', dashboardController.getRecentOrders);
router.get('/alerts', dashboardController.getAlerts);
router.get('/notifications', dashboardController.getNotifications);
router.get('/top-products', dashboardController.getTopProducts);
router.get('/top-categories', dashboardController.getTopCategories);
router.get('/payment-summary', dashboardController.getPaymentSummary);
router.get('/production-summary', dashboardController.getProductionSummary);
router.get('/inventory-summary', dashboardController.getInventorySummary);
router.get('/business-insights', dashboardController.getBusinessInsights);
router.get('/active-combos', dashboardController.getActiveCombos);

export default router;
