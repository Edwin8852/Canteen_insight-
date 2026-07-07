import app from './src/app.js';
import User from './src/modules/auth/auth.model.js';
import customerService from './src/modules/customer/customer.service.js';
// ensure initModels is called. Where is it called? Let's check src/server.js
import { sequelize } from './src/config/db.js';
import initModels from './src/models/initModels.js';

async function testDashboard() {
  try {
    initModels(sequelize);
    
    const user = await User.findOne({ where: { email: 'rethick@gmail.com' } });
    if (!user) {
      console.log('User not found');
      return;
    }
    
    console.log('User found:', user.id);
    
    const dashboard = await customerService.getDashboard(user.id);
    console.log('Dashboard Data Success');
    
  } catch (error) {
    console.error('ERROR OCCURRED:', error);
  } finally {
    process.exit(0);
  }
}

testDashboard();
