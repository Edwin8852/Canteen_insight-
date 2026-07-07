import express from 'express';
import {
  getKitchenStock,
  updateKitchenStock,
  createKitchenAlert,
  getKitchenAlerts,
  resolveKitchenAlert,
  getKitchenPredictions,
  getKitchenStockHistory,
  getKitchenDashboard
} from './kitchen.controller.js';
import { protect } from '../../shared/middlewares/auth.middleware.js';
import { restrictTo } from '../../shared/middlewares/role.middleware.js';

const router = express.Router();

router.use(protect);

// Kitchen Stock Routes
router.get('/stock', restrictTo('Admin', 'Chef', 'Staff'), getKitchenStock);
router.put('/stock/:id', restrictTo('Admin', 'Chef'), updateKitchenStock);

// Kitchen Alerts Routes
router.get('/alerts', restrictTo('Admin', 'Chef', 'Staff'), getKitchenAlerts);
router.post('/alerts', restrictTo('Admin', 'Chef'), createKitchenAlert);
router.put('/alerts/:id/resolve', restrictTo('Admin', 'Chef'), resolveKitchenAlert);

// Kitchen Analytics Routes
router.get('/predictions', restrictTo('Admin', 'Chef'), getKitchenPredictions);

// New Analytics & History
router.get('/stock/history', restrictTo('Admin', 'Chef', 'Staff'), getKitchenStockHistory);
router.get('/dashboard', restrictTo('Admin', 'Chef', 'Staff'), getKitchenDashboard);

export default router;
