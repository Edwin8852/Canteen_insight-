import { sequelize } from './src/config/db.js';
import User from './src/modules/auth/auth.model.js';
import customerService from './src/modules/customer/customer.service.js';

async function testDashboard() {
  try {
    const user = await User.findOne({ where: { email: 'rethick@gmail.com' } });
    if (!user) {
      console.log('User not found');
      return;
    }
    
    console.log('User found:', user.id);
    
    const dashboard = await customerService.getDashboard(user.id);
    console.log('Dashboard Data:', dashboard);
    
  } catch (error) {
    console.error('ERROR OCCURRED:', error);
  } finally {
    process.exit(0);
  }
}

testDashboard();
