import { Router } from 'express';
import authController from './auth.controller.js';
import { validate } from '../../shared/middlewares/validate.middleware.js';
import { registerSchema, loginSchema } from './auth.validation.js';
import { protect } from '../../shared/middlewares/auth.middleware.js';
import { restrictTo } from '../../shared/middlewares/role.middleware.js';
import { ROLES } from '../../shared/constants/roles.js';

const router = Router();

router.post('/register', protect, restrictTo(ROLES.ADMIN, ROLES.STAFF), validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);
router.patch('/change-password', protect, authController.changePassword);
router.post('/logout', protect, authController.logout);
router.get('/profile', protect, authController.getProfile);
router.get('/users', protect, restrictTo(ROLES.ADMIN, ROLES.STAFF), authController.getAllUsers);

export default router;
