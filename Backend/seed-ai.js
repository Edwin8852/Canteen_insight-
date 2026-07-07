import fs from 'fs';
import path from 'path';

const artifactsDir = 'C:\\Users\\Edwin\\.gemini\\antigravity-ide\\brain\\73f04f66-b608-478a-b599-0df2001fb02d';
const uploadDir = path.resolve('public/uploads/products');

const productsToSeed = [
  { name: 'Samosa', price: 15, cost: 8, prefix: 'samosa' },
  { name: 'Masala Dosa', price: 65, cost: 35, prefix: 'masala_dosa' },
  { name: 'Filter Coffee', price: 25, cost: 12, prefix: 'filter_coffee' },
  { name: 'South Indian Thali', price: 120, cost: 70, prefix: 'thali' },
  { name: 'Paneer Butter Masala', price: 150, cost: 80, prefix: 'paneer_masala' },
  { name: 'Medu Vada', price: 35, cost: 18, prefix: 'vada' },
  { name: 'Masala Chai', price: 20, cost: 10, prefix: 'masala_chai' },
  { name: 'Puri Bhaji', price: 60, cost: 30, prefix: 'puri_bhaji' },
  { name: 'Gulab Jamun', price: 40, cost: 15, prefix: 'gulab_jamun' }
];

async function seed() {
  const initModels = (await import('./src/models/initModels.js')).default;
  const { sequelize } = await import('./src/config/db.js');
  initModels(sequelize);
  
  const Category = (await import('./src/modules/category/category.model.js')).default;
  const Product = (await import('./src/modules/product/product.model.js')).default;
  
  let category = await Category.findOne();
  if (!category) {
    category = await Category.create({ categoryName: 'Food & Beverages', unit: 'pcs' });
  }

  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const files = fs.readdirSync(artifactsDir);

  for (const item of productsToSeed) {
    const matchingFile = files.find(f => f.startsWith(item.prefix + '_') && f.endsWith('.png'));
    if (!matchingFile) {
      console.log(`No generated image found for ${item.name}`);
      continue;
    }

    const sourcePath = path.join(artifactsDir, matchingFile);
    const destFilename = item.prefix + '.png';
    const destPath = path.join(uploadDir, destFilename);
    const dbPath = 'uploads/products/' + destFilename;
    
    fs.copyFileSync(sourcePath, destPath);
    
    const existing = await Product.findOne({ where: { productName: item.name } });
    if (!existing) {
      await Product.create({
        categoryId: category.id,
        productName: item.name,
        sellingPrice: item.price,
        costPrice: item.cost,
        availableQuantity: 100,
        unit: 'plate',
        image: dbPath,
        status: 'Active',
        minimumStock: 10
      });
      console.log(`Added ${item.name} to DB!`);
    } else {
      await existing.update({ image: dbPath });
      console.log(`Updated ${item.name} image!`);
    }
  }
  console.log('DONE SEEDING!');
  process.exit(0);
}

seed().catch(console.error);
