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
    type: DataTypes.STRING,
    defaultValue: 'System',
  },
  relatedId: {
    type: DataTypes.UUID,
    allowNull: true,
  },
  relatedModule: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  isRead: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  readAt: {
    type: DataTypes.DATE,
    allowNull: true,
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
