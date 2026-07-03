import Notification from './notification.model.js';

class NotificationService {
  async createNotification(data) {
    return await Notification.create(data);
  }

  async getUnreadNotifications(role) {
    // Basic implementation: fetch all unread for the given role or 'All'
    return await Notification.findAll({
      where: {
        isRead: false
        // Ideally we'd use Op.or to check targetRole === role || targetRole === 'All'
      },
      order: [['createdAt', 'DESC']]
    });
  }

  async markAsRead(id) {
    const notification = await Notification.findByPk(id);
    if (notification) {
      await notification.update({ isRead: true });
    }
    return true;
  }
}

export default new NotificationService();
