import { sequelize } from './src/config/db.js';

async function run() {
  try {
    await sequelize.query("ALTER TYPE enum_users_role ADD VALUE 'Chef'");
    await sequelize.query("ALTER TYPE enum_users_role ADD VALUE 'Customer'");
    console.log('Enum updated!');
  } catch(e) {
    console.log(e.message);
  }
  process.exit(0);
}

run();
