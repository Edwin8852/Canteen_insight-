import { Router } from 'express';
import cartController from './cart.controller.js';
import { protect } from '../../shared/middlewares/auth.middleware.js';
import { restrictTo } from '../../shared/middlewares/role.middleware.js';
import { ROLES } from '../../shared/constants/roles.js';

const router = Router();

// Cart is for Customers
router.use(protect);
router.use(restrictTo(ROLES.CUSTOMER));

router.get('/', cartController.getCart);
router.post('/', cartController.addToCart);
router.put('/:id', cartController.updateCartItem);
router.delete('/:id', cartController.removeFromCart);
router.delete('/', cartController.clearCart);

export default router;
