import { z } from 'zod';

export const logProductionSchema = z.object({
  productId: z.string().uuid('Invalid Product ID'),
  productionDate: z.string().optional(), // YYYY-MM-DD
  preparedQuantity: z.number().int().min(0, 'Prepared quantity cannot be negative').optional(),
  soldQuantity: z.number().int().min(0, 'Sold quantity cannot be negative').optional(),
  wasteQuantity: z.number().int().min(0, 'Waste quantity cannot be negative').optional(),
});
