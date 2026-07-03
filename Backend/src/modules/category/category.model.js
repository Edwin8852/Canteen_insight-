import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/db.js';

const Category = sequelize.define('Category', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  categoryName: {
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
  image: {
    type: DataTypes.STRING, // URL or file path
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM('Active', 'Inactive'),
    defaultValue: 'Active',
  },
  createdBy: {
    type: DataTypes.UUID, // Will link to User model
    allowNull: true,
  },
  updatedBy: {
    type: DataTypes.UUID, // Will link to User model
    allowNull: true,
  }
}, {
  timestamps: true,
  tableName: 'categories'
});

export default Category;
