import Notification from './notification.model.js';
import { Op } from 'sequelize';

class NotificationService {
  async createNotification(data) {
    return await Notification.create(data);
  }

  async getAllNotifications(role) {
    const whereClause = role ? { targetRole: { [Op.or]: [role, 'All'] } } : {};
    return await Notification.findAll({
      where: whereClause,
      order: [['createdAt', 'DESC']]
    });
  }

  async getUnreadNotifications(role) {
    const whereClause = {
      isRead: false,
      ...(role && { targetRole: { [Op.or]: [role, 'All'] } })
    };
    return await Notification.findAll({
      where: whereClause,
      order: [['createdAt', 'DESC']]
    });
  }

  async markAsRead(id) {
    const notification = await Notification.findByPk(id);
    if (notification) {
      await notification.update({ 
        isRead: true,
        readAt: new Date()
      });
      return notification;
    }
    return null;
  }

  async markAllAsRead() {
    await Notification.update(
      { isRead: true, readAt: new Date() },
      { where: { isRead: false } }
    );
    return true;
  }

  async deleteNotification(id) {
    const notification = await Notification.findByPk(id);
    if (notification) {
      await notification.destroy();
      return true;
    }
    return false;
  }
}

export default new NotificationService();
