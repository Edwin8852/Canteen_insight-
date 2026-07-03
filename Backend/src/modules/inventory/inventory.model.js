import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/db.js';
import { TRANSACTION_TYPES } from '../../shared/constants/inventoryStatus.js';

const InventoryTransaction = sequelize.define('InventoryTransaction', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  productId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  transactionType: {
    type: DataTypes.ENUM(TRANSACTION_TYPES.IN, TRANSACTION_TYPES.OUT, TRANSACTION_TYPES.ADJUSTMENT),
    allowNull: false,
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  remarks: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  updatedBy: {
    type: DataTypes.UUID,
    allowNull: false,
  }
}, {
  timestamps: true,
  tableName: 'inventory_transactions'
});

export default InventoryTransaction;
