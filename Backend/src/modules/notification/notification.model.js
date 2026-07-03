import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/db.js';

const Notification = sequelize.define('Notification', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  type: {
    type: DataTypes.ENUM('LowStock', 'NewOrder', 'System'),
    defaultValue: 'System',
  },
  isRead: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  targetRole: {
    type: DataTypes.STRING, // e.g., 'Admin', 'Staff' or 'All'
    defaultValue: 'All'
  }
}, {
  timestamps: true,
  tableName: 'notifications'
});

export default Notification;
