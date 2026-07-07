import { Router } from 'express';
import customerController from './customer.controller.js';
import { protect } from '../../shared/middlewares/auth.middleware.js';
import { restrictTo } from '../../shared/middlewares/role.middleware.js';
import { ROLES } from '../../shared/constants/roles.js';

const router = Router();

router.use(protect);

// Admin/Staff routes for managing customers
router.get('/', restrictTo(ROLES.ADMIN, ROLES.STAFF), customerController.getAllCustomers);
router.post('/', restrictTo(ROLES.ADMIN, ROLES.STAFF), customerController.createCustomer);

// Customer specific routes
router.get('/dashboard', restrictTo(ROLES.CUSTOMER), customerController.getDashboard);
router.get('/my-orders', restrictTo(ROLES.CUSTOMER), customerController.getMyOrders);
router.get('/profile', restrictTo(ROLES.CUSTOMER), customerController.getProfile);
router.put('/profile', restrictTo(ROLES.CUSTOMER), customerController.updateProfile);

export default router;
