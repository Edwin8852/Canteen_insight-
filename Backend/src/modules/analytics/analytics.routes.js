import { Router } from 'express';
import analyticsController from './analytics.controller.js';
import { protect } from '../../shared/middlewares/auth.middleware.js';
import { restrictTo } from '../../shared/middlewares/role.middleware.js';
import { ROLES } from '../../shared/constants/roles.js';

const router = Router();

router.use(protect);
router.use(restrictTo(ROLES.ADMIN));

router.get('/dashboard', analyticsController.getDashboardKPIs);
router.get('/revenue', analyticsController.getRevenueAnalytics);
router.get('/sales', analyticsController.getSalesAnalytics);
router.get('/categories', analyticsController.getCategoryDistribution);
router.get('/payments', analyticsController.getPaymentAnalytics);
router.get('/inventory', analyticsController.getInventoryIntelligence);
router.get('/forecast', analyticsController.getForecast);
router.get('/insights', analyticsController.getInsights); // Legacy fallback

export default router;
