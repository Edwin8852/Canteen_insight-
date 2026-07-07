import app from './src/app.js';
import { sequelize } from './src/config/db.js';
import initModels from './src/models/initModels.js';
import User from './src/modules/auth/auth.model.js';
import orderService from './src/modules/order/order.service.js';

async function testOrder() {
  try {
    initModels(sequelize);
    
    const user = await User.findOne({ where: { email: 'rethick@gmail.com' } });
    if (!user) {
      console.log('User not found');
      return;
    }
    
    // Simulate what CustomerCart.jsx sends:
    const data = {
      items: [
        { productId: 'f56860db-c2cc-4a6c-94cc-bf4ab26207ec', quantity: 1 } // I will just pass a dummy to see if the payload is bad. Wait, I need a real ID.
      ],
      taxAmount: 2.5,
      discountAmount: 0
    };

    // First fetch product to get a valid ID
    const Product = (await import('./src/modules/product/product.model.js')).default;
    const product = await Product.findOne();
    if (!product) { console.log('No product found'); return; }
    
    data.items[0].productId = product.id;

    const order = await orderService.createOrder(data, user.id);
    console.log('Order created successfully!', order.orderNumber);
    
  } catch (error) {
    console.error('ERROR OCCURRED:', error);
  } finally {
    process.exit(0);
  }
}

testOrder();
