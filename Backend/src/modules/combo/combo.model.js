import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/db.js';

const Combo = sequelize.define('Combo', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  comboName: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  image: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  comboPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  offerStartDate: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  offerEndDate: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM('Active', 'Inactive'),
    defaultValue: 'Active',
  },
  createdBy: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  updatedBy: {
    type: DataTypes.UUID,
    allowNull: false,
  }
}, {
  timestamps: true,
  tableName: 'combos'
});

export default Combo;
