import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/db.js';

const Chef = sequelize.define('Chef', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    unique: true,
  },
  employeeId: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  shift: {
    type: DataTypes.ENUM('Morning', 'Evening', 'Night'),
    defaultValue: 'Morning',
  },
  experience: {
    type: DataTypes.INTEGER, // years
    defaultValue: 0,
  },
  specialization: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM('Active', 'Inactive'),
    defaultValue: 'Active',
  },
  createdBy: {
    type: DataTypes.UUID,
    allowNull: true,
  }
}, {
  timestamps: true,
  tableName: 'chefs'
});

export default Chef;
