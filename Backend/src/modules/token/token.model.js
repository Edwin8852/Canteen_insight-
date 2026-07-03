import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/db.js';
import { TOKEN_STATUS } from '../../shared/constants/orderStatus.js';

const Token = sequelize.define('Token', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  tokenNumber: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  orderId: {
    type: DataTypes.UUID,
    allowNull: true, // Will be linked properly in Phase 9
  },
  status: {
    type: DataTypes.ENUM(
      TOKEN_STATUS.WAITING,
      TOKEN_STATUS.PREPARING,
      TOKEN_STATUS.READY,
      TOKEN_STATUS.DELIVERED,
      TOKEN_STATUS.CANCELLED
    ),
    defaultValue: TOKEN_STATUS.WAITING,
  },
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  timestamps: true,
  tableName: 'tokens'
});

export default Token;
