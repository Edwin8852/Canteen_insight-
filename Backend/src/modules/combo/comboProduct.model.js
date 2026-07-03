import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/db.js';

// Junction table for Many-to-Many relationship between Combo and Product
const ComboProduct = sequelize.define('ComboProduct', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  comboId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  productId: {
    type: DataTypes.UUID,
    allowNull: false,
  }
}, {
  timestamps: false,
  tableName: 'combo_products'
});

export default ComboProduct;
