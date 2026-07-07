import { z } from 'zod';

export const createComboSchema = z.object({
  comboName: z.string().min(2, 'Combo name must be at least 2 characters'),
  description: z.string().optional(),
  categoryId: z.string().uuid('Invalid Category ID').optional().nullable(),
  price: z.number().positive('Combo price must be greater than 0'),
  originalPrice: z.number().nonnegative('Original price must be 0 or greater').optional(),
  discount: z.number().nonnegative('Discount must be 0 or greater').optional(),
  availableQuantity: z.number().int().nonnegative('Quantity must be 0 or greater').optional(),
  preparationTime: z.number().int().nonnegative('Time must be 0 or greater').optional(),
  image: z.string().optional(),
  productIds: z.array(z.string().uuid('Invalid Product ID')).min(1, 'At least one product is required'),
  status: z.enum(['Active', 'Inactive']).optional(),
});

export const updateComboSchema = z.object({
  comboName: z.string().min(2, 'Combo name must be at least 2 characters').optional(),
  description: z.string().optional(),
  categoryId: z.string().uuid('Invalid Category ID').optional().nullable(),
  price: z.number().positive('Combo price must be greater than 0').optional(),
  originalPrice: z.number().nonnegative('Original price must be 0 or greater').optional(),
  discount: z.number().nonnegative('Discount must be 0 or greater').optional(),
  availableQuantity: z.number().int().nonnegative('Quantity must be 0 or greater').optional(),
  preparationTime: z.number().int().nonnegative('Time must be 0 or greater').optional(),
  image: z.string().optional(),
  productIds: z.array(z.string().uuid('Invalid Product ID')).min(1, 'At least one product is required').optional(),
  status: z.enum(['Active', 'Inactive']).optional(),
});
