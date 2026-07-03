import { Router } from 'express';
import reportController from './report.controller.js';
import { protect } from '../../shared/middlewares/auth.middleware.js';
import { restrictTo } from '../../shared/middlewares/role.middleware.js';
import { ROLES } from '../../shared/constants/roles.js';

const router = Router();

router.use(protect);
router.use(restrictTo(ROLES.ADMIN));

router.get('/sales', reportController.downloadSalesReport);
router.get('/inventory', reportController.downloadInventoryReport);

export default router;
