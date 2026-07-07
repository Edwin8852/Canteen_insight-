import { sequelize } from './src/config/db.js';
import Product from './src/modules/product/product.model.js';

async function seedProductImages() {
  try {
    await sequelize.authenticate();
    console.log('Connected to DB');

    await Product.update(
      { image: 'uploads/products/filter_coffee.png' },
      { where: { productName: 'Filter Coffee' } }
    );
    console.log('Updated Filter Coffee');

    await Product.update(
      { image: 'uploads/products/masala_dosa.png' },
      { where: { productName: 'Masala Dosa' } }
    );
    console.log('Updated Masala Dosa');

    await Product.update(
      { image: 'uploads/products/veg_sandwich.png' },
      { where: { productName: 'Veg Sandwich' } }
    );
    console.log('Updated Veg Sandwich');

    console.log('Product image seeding complete');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding images:', error);
    process.exit(1);
  }
}

seedProductImages();
