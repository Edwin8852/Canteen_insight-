import { Router } from 'express';
import paymentController from './payment.controller.js';
import { validate } from '../../shared/middlewares/validate.middleware.js';
import { processPaymentSchema } from './payment.validation.js';
import { protect } from '../../shared/middlewares/auth.middleware.js';

const router = Router();

router.use(protect);

router.post('/process', validate(processPaymentSchema), paymentController.processPayment);
router.get('/', paymentController.getAllPayments);
router.get('/order/:orderId', paymentController.getPaymentByOrder);

export default router;
