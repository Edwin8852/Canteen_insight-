import { Router } from 'express';
import notificationController from './notification.controller.js';
import { protect } from '../../shared/middlewares/auth.middleware.js';

const router = Router();

router.use(protect);
router.get('/', notificationController.getAll);
router.get('/unread', notificationController.getUnread);
router.patch('/read-all', notificationController.markAllAsRead);
router.patch('/:id/read', notificationController.markAsRead);
router.delete('/:id', notificationController.deleteNotification);

export default router;
