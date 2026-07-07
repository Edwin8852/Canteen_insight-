import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/db.js';

const Cart = sequelize.define('Cart', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  customerId: {
    type: DataTypes.UUID,
    allowNull: false,
    unique: true // One active cart per customer
  }
}, {
  timestamps: true,
  tableName: 'carts'
});

export default Cart;
