import { z } from 'zod';

export const createProductSchema = z.object({
  categoryId: z.string().uuid('Invalid Category ID'),
  productName: z.string().min(2, 'Product name must be at least 2 characters'),
  description: z.string().optional(),
  sellingPrice: z.coerce.number().positive('Selling price must be greater than 0'),
  costPrice: z.coerce.number().positive('Cost price must be greater than 0'),
  availableQuantity: z.coerce.number().int().min(0).optional(),
  unit: z.string().min(1, 'Unit is required'),
  image: z.string().optional().or(z.literal('')),
  barcode: z.string().optional(),
  minimumStock: z.coerce.number().int().min(0).optional(),
  status: z.enum(['Active', 'Inactive']).optional(),
});

export const updateProductSchema = z.object({
  categoryId: z.string().uuid('Invalid Category ID').optional(),
  productName: z.string().min(2, 'Product name must be at least 2 characters').optional(),
  description: z.string().optional(),
  sellingPrice: z.coerce.number().positive('Selling price must be greater than 0').optional(),
  costPrice: z.coerce.number().positive('Cost price must be greater than 0').optional(),
  availableQuantity: z.coerce.number().int().min(0).optional(),
  unit: z.string().min(1, 'Unit is required').optional(),
  image: z.string().optional().or(z.literal('')),
  barcode: z.string().optional(),
  minimumStock: z.coerce.number().int().min(0).optional(),
  status: z.enum(['Active', 'Inactive']).optional(),
});
