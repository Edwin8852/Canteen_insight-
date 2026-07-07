import { Op } from 'sequelize';

async function fixCategories() {
  const initModels = (await import('./src/models/initModels.js')).default;
  const { sequelize } = await import('./src/config/db.js');
  initModels(sequelize);
  
  const Category = (await import('./src/modules/category/category.model.js')).default;
  const Product = (await import('./src/modules/product/product.model.js')).default;

  const categories = await Category.findAll();
  const getCatId = (name) => categories.find(c => c.categoryName === name)?.id;

  const mapping = {
    'Filter Coffee': 'Beverages',
    'Masala Chai': 'Beverages',
    'Fresh Mojito': 'Bakery & Drinks',
    'Chocolate Milkshake': 'Bakery & Drinks',
    'Samosa': 'Snacks',
    'Medu Vada': 'Snacks',
    'Veg Puff': 'Bakery & Drinks', // Or Snacks
    'French Fries': 'Bakery & Drinks', // Or Snacks
    'Masala Dosa': 'Meals',
    'South Indian Thali': 'Meals',
    'Idli Sambar': 'Meals',
    'Paneer Butter Masala': 'Meals',
    'Puri Bhaji': 'Meals',
    'Gulab Jamun': 'Snacks'
  };

  for (const [productName, catName] of Object.entries(mapping)) {
    const catId = getCatId(catName) || getCatId('Snacks'); // fallback
    const product = await Product.findOne({ where: { productName } });
    if (product && catId) {
      await product.update({ categoryId: catId });
      console.log(`Updated ${productName} to ${catName}`);
    }
  }

  console.log('DONE FIXING CATEGORIES!');
  process.exit(0);
}

fixCategories().catch(console.error);
