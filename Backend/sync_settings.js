import { sequelize } from './src/config/db.js';
import SystemSettings from './src/modules/settings/settings.model.js';

async function syncSettings() {
  try {
    await sequelize.authenticate();
    console.log('Connected to DB');

    await SystemSettings.sync({ alter: true });
    console.log('SystemSettings table created/updated');

    process.exit(0);
  } catch (error) {
    console.error('Error syncing SystemSettings:', error);
    process.exit(1);
  }
}

syncSettings();
