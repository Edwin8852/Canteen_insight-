import app from './src/app.js';
import { sequelize } from './src/config/db.js';
import initModels from './src/models/initModels.js';
import User from './src/modules/auth/auth.model.js';
import cartService from './src/modules/cart/cart.service.js';

async function testCart() {
  try {
    initModels(sequelize);
    
    const user = await User.findOne({ where: { email: 'rethick@gmail.com' } });
    if (!user) {
      console.log('User not found');
      return;
    }
    
    const cart = await cartService.getCart(user.id);
    console.log('Cart fetched successfully!', cart.id);
    
  } catch (error) {
    console.error('ERROR OCCURRED:', error);
  } finally {
    process.exit(0);
  }
}

testCart();
