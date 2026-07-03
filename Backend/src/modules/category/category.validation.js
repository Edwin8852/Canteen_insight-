import { z } from 'zod';

export const createCategorySchema = z.object({
  categoryName: z.string().min(2, 'Category name must be at least 2 characters'),
  description: z.string().optional(),
  image: z.string().optional().or(z.literal('')),
  status: z.enum(['Active', 'Inactive']).optional(),
});

export const updateCategorySchema = z.object({
  categoryName: z.string().min(2, 'Category name must be at least 2 characters').optional(),
  description: z.string().optional(),
  image: z.string().optional().or(z.literal('')),
  status: z.enum(['Active', 'Inactive']).optional(),
});
