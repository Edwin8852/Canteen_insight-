import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/db.js';
import { PAYMENT_STATUS, PAYMENT_METHODS } from '../../shared/constants/paymentStatus.js';

const Payment = sequelize.define('Payment', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  orderId: {
    type: DataTypes.UUID,
    allowNull: false,
    unique: true, // Assuming one payment record per order for simplicity
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  paymentMethod: {
    type: DataTypes.ENUM(
      PAYMENT_METHODS.CASH,
      PAYMENT_METHODS.CARD,
      PAYMENT_METHODS.UPI
    ),
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM(
      PAYMENT_STATUS.PENDING,
      PAYMENT_STATUS.PAID,
      PAYMENT_STATUS.FAILED
    ),
    defaultValue: PAYMENT_STATUS.PENDING,
  },
  transactionId: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  processedBy: {
    type: DataTypes.UUID,
    allowNull: false,
  }
}, {
  timestamps: true,
  tableName: 'payments'
});

export default Payment;
