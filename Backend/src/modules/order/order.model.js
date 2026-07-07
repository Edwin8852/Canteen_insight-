import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/db.js';
import { ORDER_STATUS } from '../../shared/constants/orderStatus.js';

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  orderNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  totalAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
  },
  taxAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
  },
  discountAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
  },
  netAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: ORDER_STATUS.PENDING,
  },
  createdBy: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  assignedChefId: {
    type: DataTypes.UUID,
    allowNull: true,
  },
  priority: {
    type: DataTypes.STRING,
    defaultValue: 'Normal',
  },
  orderType: {
    type: DataTypes.STRING,
    defaultValue: 'Dine In',
  },
  paymentStatus: {
    type: DataTypes.STRING,
    defaultValue: 'Pending',
  },
  customerName: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  customerMobile: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  startTime: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  estimatedDeliveryTime: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  delayedTime: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  isPaused: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  }
}, {
  timestamps: true,
  tableName: 'orders'
});

export default Order;
