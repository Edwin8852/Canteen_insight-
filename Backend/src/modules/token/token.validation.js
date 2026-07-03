import { z } from 'zod';
import { TOKEN_STATUS } from '../../shared/constants/orderStatus.js';

export const updateTokenStatusSchema = z.object({
  status: z.enum([
    TOKEN_STATUS.WAITING,
    TOKEN_STATUS.PREPARING,
    TOKEN_STATUS.READY,
    TOKEN_STATUS.DELIVERED,
    TOKEN_STATUS.CANCELLED
  ], 'Invalid token status')
});
