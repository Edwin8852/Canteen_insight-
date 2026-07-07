import { sequelize } from './src/config/db.js';

async function updateImages() {
  try {
    await sequelize.query("UPDATE categories SET image = 'uploads/categories/beverages.png' WHERE \"categoryName\" = 'Beverages'");
    await sequelize.query("UPDATE categories SET image = 'uploads/categories/snacks.png' WHERE \"categoryName\" = 'Snacks'");
    await sequelize.query("UPDATE categories SET image = 'uploads/categories/meals.png' WHERE \"categoryName\" = 'Meals'");
    console.log('Database updated!');
  } catch(e) {
    console.error(e);
  } finally {
    process.exit(0);
  }
}

updateImages();
