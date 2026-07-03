import { Router } from 'express';
import dashboardController from './dashboard.controller.js';
import { protect } from '../../shared/middlewares/auth.middleware.js';

const router = Router();

router.use(protect);
router.get('/stats', dashboardController.getStats);

export default router;
