import { Router } from 'express';
import notificationController from './notification.controller.js';
import { protect } from '../../shared/middlewares/auth.middleware.js';

const router = Router();

router.use(protect);
router.get('/unread', notificationController.getUnread);
router.put('/:id/read', notificationController.markAsRead);

export default router;
