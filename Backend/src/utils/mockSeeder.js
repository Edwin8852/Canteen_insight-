import Category from '../modules/category/category.model.js';
import Product from '../modules/product/product.model.js';
import { PRODUCT_STATUS } from '../shared/constants/productStatus.js';

export const seedMockData = async () => {
  try {
    // Check if categories exist
    const categoryCount = await Category.count();
    
    if (categoryCount === 0) {
      console.log('🌱 Database is empty. Seeding mock data...');
      
      // 1. Create Categories
      const categories = await Category.bulkCreate([
        { categoryName: 'Beverages', description: 'Hot and cold drinks' },
        { categoryName: 'Snacks', description: 'Quick bites and snacks' },
        { categoryName: 'Meals', description: 'Full course meals' }
      ]);
      
      console.log('✅ Categories seeded');

      // 2. Create Products
      await Product.bulkCreate([
        {
          productName: 'Filter Coffee',
          categoryId: categories[0].id,
          costPrice: 15.00,
          sellingPrice: 25.00,
          unit: 'Cup',
          availableQuantity: 100,
          minimumStock: 20,
          status: PRODUCT_STATUS.AVAILABLE
        },
        {
          productName: 'Masala Dosa',
          categoryId: categories[2].id,
          costPrice: 40.00,
          sellingPrice: 80.00,
          unit: 'Plate',
          availableQuantity: 50,
          minimumStock: 10,
          status: PRODUCT_STATUS.AVAILABLE
        },
        {
          productName: 'Veg Sandwich',
          categoryId: categories[1].id,
          costPrice: 25.00,
          sellingPrice: 50.00,
          unit: 'Piece',
          availableQuantity: 5, // Intentionally low for "Low Stock" widget
          minimumStock: 15,
          status: PRODUCT_STATUS.AVAILABLE
        }
      ]);
      
      console.log('✅ Products seeded');
      console.log('🎉 Mock Data Seeding Complete!');
    } else {
      console.log('ℹ️ Mock data already exists. Skipping seed.');
    }
  } catch (error) {
    console.error('❌ Error seeding mock data:', error.message);
  }
};
