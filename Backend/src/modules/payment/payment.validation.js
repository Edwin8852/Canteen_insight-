import { z } from 'zod';
import { PAYMENT_STATUS, PAYMENT_METHODS } from '../../shared/constants/paymentStatus.js';

export const processPaymentSchema = z.object({
  orderId: z.string().uuid('Invalid Order ID'),
  paymentMethod: z.enum([PAYMENT_METHODS.CASH, PAYMENT_METHODS.CARD, PAYMENT_METHODS.UPI]),
  status: z.enum([PAYMENT_STATUS.PENDING, PAYMENT_STATUS.PAID, PAYMENT_STATUS.FAILED]),
  transactionId: z.string().optional()
});
