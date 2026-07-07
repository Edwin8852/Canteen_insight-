import { Router } from 'express';
import chefController from './chef.controller.js';
import { protect } from '../../shared/middlewares/auth.middleware.js';
import { restrictTo } from '../../shared/middlewares/role.middleware.js';
import { ROLES } from '../../shared/constants/roles.js';

const router = Router();

router.use(protect);

// Admin only routes for managing chefs
router.get('/', restrictTo(ROLES.ADMIN), chefController.getAllChefs);
router.post('/', restrictTo(ROLES.ADMIN), chefController.createChef);

// Chef specific routes
// Kitchen display endpoint - fetch active orders
router.get('/queue', restrictTo(ROLES.ADMIN, ROLES.CHEF, ROLES.STAFF), chefController.getKitchenQueue);

export default router;
