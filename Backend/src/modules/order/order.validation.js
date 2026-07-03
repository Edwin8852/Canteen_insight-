import { z } from 'zod';
import { ORDER_STATUS } from '../../shared/constants/orderStatus.js';

const orderItemSchema = z.object({
  productId: z.string().uuid().optional(),
  comboId: z.string().uuid().optional(),
  quantity: z.number().int().positive('Quantity must be greater than 0'),
}).refine(data => data.productId || data.comboId, {
  message: "Either productId or comboId must be provided"
});

export const createOrderSchema = z.object({
  items: z.array(orderItemSchema).min(1, 'Order must contain at least one item'),
  discountAmount: z.number().min(0).optional(),
  taxAmount: z.number().min(0).optional(),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum([
    ORDER_STATUS.PENDING,
    ORDER_STATUS.CONFIRMED,
    ORDER_STATUS.COMPLETED,
    ORDER_STATUS.CANCELLED
  ], 'Invalid order status')
});
