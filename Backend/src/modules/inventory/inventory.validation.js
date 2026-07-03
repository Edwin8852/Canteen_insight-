import { z } from 'zod';
import { TRANSACTION_TYPES } from '../../shared/constants/inventoryStatus.js';

export const createTransactionSchema = z.object({
  productId: z.string().uuid('Invalid Product ID'),
  transactionType: z.enum([TRANSACTION_TYPES.IN, TRANSACTION_TYPES.OUT, TRANSACTION_TYPES.ADJUSTMENT]),
  quantity: z.number().int().min(0, 'Quantity cannot be negative'),
  remarks: z.string().optional(),
});
