import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/db.js';

const KitchenAlert = sequelize.define('KitchenAlert', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  productId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  chefId: {
    type: DataTypes.UUID,
    allowNull: true,
  },
  remainingQuantity: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  minimumQuantity: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  alertType: {
    type: DataTypes.ENUM('Low Stock', 'Out of Stock', 'Critical'),
    allowNull: false,
  },
  message: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  priority: {
    type: DataTypes.ENUM('Low', 'Medium', 'High', 'Critical'),
    defaultValue: 'Medium',
  },
  status: {
    type: DataTypes.ENUM('Active', 'Resolved'),
    defaultValue: 'Active',
  }
}, {
  timestamps: true,
  tableName: 'kitchen_alerts'
});

export default KitchenAlert;
