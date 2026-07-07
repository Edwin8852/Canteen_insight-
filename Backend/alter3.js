import { sequelize } from './src/config/db.js';

const alterUsers = async () => {
  try {
    // Add phone column
    await sequelize.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "phone" VARCHAR(255) UNIQUE;`);
    // Add isFirstLogin column
    await sequelize.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "isFirstLogin" BOOLEAN DEFAULT true;`);
    console.log('Successfully added phone and isFirstLogin to users table');
  } catch (error) {
    console.log('Error altering table:', error.message);
  }
  process.exit(0);
};

alterUsers();
