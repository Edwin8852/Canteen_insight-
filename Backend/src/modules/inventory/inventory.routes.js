import { Router } from 'express';
import inventoryController from './inventory.controller.js';
import { validate } from '../../shared/middlewares/validate.middleware.js';
import { createTransactionSchema } from './inventory.validation.js';
import { protect } from '../../shared/middlewares/auth.middleware.js';
import { restrictTo } from '../../shared/middlewares/role.middleware.js';
import { ROLES } from '../../shared/constants/roles.js';

const router = Router();

// Protect all routes
router.use(protect);

// Both Admin and Staff might need to see stock history and low stock
router.get('/history', inventoryController.getStockHistory);
router.get('/low-stock', inventoryController.getLowStockProducts);

// Only Admin should process manual inventory transactions like Stock In, Out, Adjustment
// (Note: Automatic stock reduction during orders will be handled programmatically by Order Service, not via this route)
router.use(restrictTo(ROLES.ADMIN));
router.post('/transaction', validate(createTransactionSchema), inventoryController.processTransaction);

export default router;
