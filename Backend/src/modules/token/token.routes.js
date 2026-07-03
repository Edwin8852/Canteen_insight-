import { Router } from 'express';
import tokenController from './token.controller.js';
import { validate } from '../../shared/middlewares/validate.middleware.js';
import { updateTokenStatusSchema } from './token.validation.js';
import { protect } from '../../shared/middlewares/auth.middleware.js';

const router = Router();

// Protect all routes
router.use(protect);

router.get('/daily', tokenController.getTokensByDate);
router.post('/generate', tokenController.generateToken); // Mainly for testing until Orders are built
router.put('/:id/status', validate(updateTokenStatusSchema), tokenController.updateTokenStatus);

export default router;
