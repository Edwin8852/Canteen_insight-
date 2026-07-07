import { sequelize } from './src/config/db.js';

const alterEnums = async () => {
  try {
    await sequelize.query(`ALTER TYPE enum_orders_status ADD VALUE IF NOT EXISTS 'Accepted'`);
    await sequelize.query(`ALTER TYPE enum_orders_status ADD VALUE IF NOT EXISTS 'Rejected'`);
    console.log('Successfully updated order status enums');
  } catch (error) {
    console.log('Note: Order status might already exist or table not ready.', error.message);
  }
  process.exit(0);
};

alterEnums();
