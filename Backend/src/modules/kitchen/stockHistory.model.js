import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/db.js';
import Product from '../product/product.model.js';

const StockHistory = sequelize.define('StockHistory', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  productId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'products',
      key: 'id'
    }
  },
  chefName: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  orderToken: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  preparedQuantity: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 0,
  },
  soldQuantity: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 0,
  },
  remainingQuantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  action: {
    type: DataTypes.STRING, // e.g., 'ORDER_COMPLETED', 'MANUAL_UPDATE'
    allowNull: false,
    defaultValue: 'ORDER_COMPLETED'
  }
}, {
  timestamps: true,
  tableName: 'stock_histories'
});

// Associations
StockHistory.belongsTo(Product, { foreignKey: 'productId', as: 'product' });
Product.hasMany(StockHistory, { foreignKey: 'productId', as: 'stockHistory' });

export default StockHistory;
