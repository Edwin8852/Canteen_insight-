import { Router } from 'express';
import salesController from './sales.controller.js';
import { protect } from '../../shared/middlewares/auth.middleware.js';
import { restrictTo } from '../../shared/middlewares/role.middleware.js';
import { ROLES } from '../../shared/constants/roles.js';

const router = Router();

// Protect all routes
router.use(protect);

// Only Admin should view sales reports
router.use(restrictTo(ROLES.ADMIN));

router.get('/summary', salesController.getSalesSummary);

export default router;
