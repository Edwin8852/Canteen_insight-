import app from './src/app.js';
import { sequelize } from './src/config/db.js';
import initModels from './src/models/initModels.js';
import Category from './src/modules/category/category.model.js';
import Product from './src/modules/product/product.model.js';
import Combo from './src/modules/combo/combo.model.js';
import User from './src/modules/auth/auth.model.js';

async function seedData() {
  try {
    initModels(sequelize);
    
    const adminUser = await User.findOne({ where: { role: 'Admin' } });
    if (!adminUser) {
      console.log('No admin user found to attribute seeds to.');
      process.exit(1);
    }

    const categoriesCount = await Category.count();
    if (categoriesCount > 0) {
      console.log('Database already has data. Skipping seed.');
      process.exit(0);
    }

    console.log('Seeding Categories...');
    const catBreakfast = await Category.create({ name: 'Breakfast', description: 'Morning meals', createdBy: adminUser.id });
    const catLunch = await Category.create({ name: 'Lunch', description: 'Afternoon meals', createdBy: adminUser.id });
    const catSnacks = await Category.create({ name: 'Snacks', description: 'Quick bites', createdBy: adminUser.id });
    const catBeverages = await Category.create({ name: 'Beverages', description: 'Drinks', createdBy: adminUser.id });

    console.log('Seeding Products...');
    const productsToCreate = [
      { categoryId: catBreakfast.id, productName: 'Masala Dosa', sellingPrice: 50, costPrice: 30, availableQuantity: 50, unit: 'plate', status: 'Active', createdBy: adminUser.id },
      { categoryId: catBreakfast.id, productName: 'Idli Sambar', sellingPrice: 40, costPrice: 20, availableQuantity: 100, unit: 'plate', status: 'Active', createdBy: adminUser.id },
      { categoryId: catLunch.id, productName: 'Veg Thali', sellingPrice: 120, costPrice: 80, availableQuantity: 30, unit: 'plate', status: 'Active', createdBy: adminUser.id },
      { categoryId: catLunch.id, productName: 'Paneer Butter Masala', sellingPrice: 150, costPrice: 100, availableQuantity: 20, unit: 'plate', status: 'Active', createdBy: adminUser.id },
      { categoryId: catSnacks.id, productName: 'Samosa', sellingPrice: 15, costPrice: 8, availableQuantity: 100, unit: 'pcs', status: 'Active', createdBy: adminUser.id },
      { categoryId: catBeverages.id, productName: 'Masala Chai', sellingPrice: 15, costPrice: 5, availableQuantity: 200, unit: 'cup', status: 'Active', createdBy: adminUser.id },
      { categoryId: catBeverages.id, productName: 'Filter Coffee', sellingPrice: 20, costPrice: 8, availableQuantity: 150, unit: 'cup', status: 'Active', createdBy: adminUser.id },
    ];

    for (const p of productsToCreate) {
      await Product.create(p);
    }

    console.log('Seeding Combos...');
    await Combo.create({
      comboName: 'Breakfast Special',
      description: 'Dosa + Filter Coffee',
      price: 70,
      offerPrice: 60,
      availableQuantity: 50,
      status: 'Active',
      createdBy: adminUser.id,
      updatedBy: adminUser.id
    });

    console.log('Seeding complete!');
  } catch (error) {
    console.error('ERROR SEEDING:', error);
  } finally {
    process.exit(0);
  }
}

seedData();
