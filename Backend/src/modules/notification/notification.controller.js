import notificationService from './notification.service.js';
import { successResponse } from '../../shared/utils/response.js';

class NotificationController {
  getUnread = async (req, res, next) => {
    try {
      const notifications = await notificationService.getUnreadNotifications(req.user.role);
      successResponse(res, 200, 'Notifications retrieved successfully', notifications);
    } catch (error) {
      next(error);
    }
  };

  markAsRead = async (req, res, next) => {
    try {
      await notificationService.markAsRead(req.params.id);
      successResponse(res, 200, 'Notification marked as read');
    } catch (error) {
      next(error);
    }
  };
}

export default new NotificationController();
