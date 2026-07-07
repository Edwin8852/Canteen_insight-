import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/db.js';

const Product = sequelize.define('Product', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  categoryId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  productName: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  image: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  sellingPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  costPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  availableQuantity: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  preparedQuantity: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  soldQuantity: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  lastPreparedTime: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  unit: {
    type: DataTypes.STRING, // e.g., 'pcs', 'kg', 'ltr', 'plate'
    allowNull: false,
  },
  barcode: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  minimumStock: {
    type: DataTypes.INTEGER,
    defaultValue: 5,
  },
  status: {
    type: DataTypes.ENUM('Active', 'Inactive'),
    defaultValue: 'Active',
  },
  createdBy: {
    type: DataTypes.UUID,
    allowNull: true,
  },
  updatedBy: {
    type: DataTypes.UUID,
    allowNull: true,
  }
}, {
  timestamps: true,
  tableName: 'products'
});

export default Product;
