import { Router } from 'express';
import orderController from './order.controller.js';
import { validate } from '../../shared/middlewares/validate.middleware.js';
import { createOrderSchema } from './order.validation.js';
import { protect } from '../../shared/middlewares/auth.middleware.js';

const router = Router();

router.use(protect);

router.post('/', validate(createOrderSchema), orderController.createOrder);
router.get('/', orderController.getAllOrders);
router.get('/chef', orderController.getChefOrders);
router.get('/:id', orderController.getOrderById);
router.patch('/accept/:id', orderController.acceptOrder);
router.patch('/reject/:id', orderController.rejectOrder);
router.patch('/assign-chef/:id', orderController.assignChef);
router.patch('/:id/status', orderController.updateOrderStatus);
router.patch('/:id/start', orderController.startPreparing);
router.patch('/:id/ready', orderController.markReady);
router.patch('/:id/delay', orderController.delayOrder);
router.patch('/:id/pause', orderController.pauseOrder);
router.patch('/:id/resume', orderController.resumeOrder);
export default router;
