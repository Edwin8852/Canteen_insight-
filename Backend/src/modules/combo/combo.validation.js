import { z } from 'zod';

export const createComboSchema = z.object({
  comboName: z.string().min(2, 'Combo name must be at least 2 characters'),
  comboPrice: z.number().positive('Combo price must be greater than 0'),
  productIds: z.array(z.string().uuid('Invalid Product ID')).min(1, 'At least one product is required'),
  offerStartDate: z.string().optional(), // YYYY-MM-DD
  offerEndDate: z.string().optional(), // YYYY-MM-DD
  status: z.enum(['Active', 'Inactive']).optional(),
});

export const updateComboSchema = z.object({
  comboName: z.string().min(2, 'Combo name must be at least 2 characters').optional(),
  comboPrice: z.number().positive('Combo price must be greater than 0').optional(),
  productIds: z.array(z.string().uuid('Invalid Product ID')).min(1, 'At least one product is required').optional(),
  offerStartDate: z.string().optional(), // YYYY-MM-DD
  offerEndDate: z.string().optional(), // YYYY-MM-DD
  status: z.enum(['Active', 'Inactive']).optional(),
});
