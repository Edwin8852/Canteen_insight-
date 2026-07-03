import { Router } from 'express';
import orderController from './order.controller.js';
import { validate } from '../../shared/middlewares/validate.middleware.js';
import { createOrderSchema } from './order.validation.js';
import { protect } from '../../shared/middlewares/auth.middleware.js';

const router = Router();

router.use(protect);

router.post('/', validate(createOrderSchema), orderController.createOrder);
router.get('/', orderController.getAllOrders);
router.get('/:id', orderController.getOrderById);

export default router;
