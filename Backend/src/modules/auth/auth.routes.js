import { Router } from 'express';
import authController from './auth.controller.js';
import { validate } from '../../shared/middlewares/validate.middleware.js';
import { registerSchema, loginSchema } from './auth.validation.js';
import { protect } from '../../shared/middlewares/auth.middleware.js';

const router = Router();

router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);
router.post('/logout', protect, authController.logout);
router.get('/profile', protect, authController.getProfile);

export default router;
