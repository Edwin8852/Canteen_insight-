import { Router } from 'express';
import analyticsController from './analytics.controller.js';
import { protect } from '../../shared/middlewares/auth.middleware.js';
import { restrictTo } from '../../shared/middlewares/role.middleware.js';
import { ROLES } from '../../shared/constants/roles.js';

const router = Router();

router.use(protect);
router.use(restrictTo(ROLES.ADMIN));

router.get('/insights', analyticsController.getInsights);

export default router;
