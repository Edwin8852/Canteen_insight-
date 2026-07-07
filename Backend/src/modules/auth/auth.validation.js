import { z } from 'zod';
import { ROLES } from '../../shared/constants/roles.js';

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum([ROLES.ADMIN, ROLES.STAFF, ROLES.CHEF, ROLES.CUSTOMER]).optional(),
});

export const loginSchema = z.object({
  identifier: z.string().min(1, 'Email or Mobile Number is required'),
  password: z.string().min(1, 'Password is required'),
});
