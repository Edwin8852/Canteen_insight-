import notificationService from './notification.service.js';
import { successResponse } from '../../shared/utils/response.js';

class NotificationController {
  getAll = async (req, res, next) => {
    try {
      const notifications = await notificationService.getAllNotifications(req.user.role);
      successResponse(res, 200, 'All notifications retrieved successfully', notifications);
    } catch (error) {
      next(error);
    }
  };

  getUnread = async (req, res, next) => {
    try {
      const notifications = await notificationService.getUnreadNotifications(req.user.role);
      successResponse(res, 200, 'Unread notifications retrieved successfully', notifications);
    } catch (error) {
      next(error);
    }
  };

  markAsRead = async (req, res, next) => {
    try {
      const notification = await notificationService.markAsRead(req.params.id);
      if (!notification) {
        return successResponse(res, 404, 'Notification not found');
      }
      successResponse(res, 200, 'Notification marked as read', notification);
    } catch (error) {
      next(error);
    }
  };

  markAllAsRead = async (req, res, next) => {
    try {
      await notificationService.markAllAsRead();
      successResponse(res, 200, 'All notifications marked as read');
    } catch (error) {
      next(error);
    }
  };

  deleteNotification = async (req, res, next) => {
    try {
      const deleted = await notificationService.deleteNotification(req.params.id);
      if (!deleted) {
        return successResponse(res, 404, 'Notification not found');
      }
      successResponse(res, 200, 'Notification deleted successfully');
    } catch (error) {
      next(error);
    }
  };
}

export default new NotificationController();
