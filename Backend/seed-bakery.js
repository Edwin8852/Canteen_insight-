import fs from 'fs';
import path from 'path';

const artifactsDir = 'C:\\Users\\Edwin\\.gemini\\antigravity-ide\\brain\\73f04f66-b608-478a-b599-0df2001fb02d';
const uploadDir = path.resolve('public/uploads/products');

const bakeryProducts = [
  { name: 'Fresh Mojito', price: 60, cost: 30, prefix: 'cool_drink' },
  { name: 'Chocolate Milkshake', price: 80, cost: 40, prefix: 'milkshake' },
  { name: 'Veg Puff', price: 25, cost: 12, prefix: 'veg_puff' },
  { name: 'French Fries', price: 50, cost: 20, prefix: 'french_fries' }
];

async function seedBakery() {
  const initModels = (await import('./src/models/initModels.js')).default;
  const { sequelize } = await import('./src/config/db.js');
  initModels(sequelize);
  
  const Category = (await import('./src/modules/category/category.model.js')).default;
  const Product = (await import('./src/modules/product/product.model.js')).default;
  
  let category = await Category.findOne({ where: { categoryName: 'Bakery & Drinks' }});
  if (!category) {
    category = await Category.create({ categoryName: 'Bakery & Drinks', unit: 'pcs' });
  }

  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const files = fs.readdirSync(artifactsDir);

  for (const item of bakeryProducts) {
    // Find the latest generated image for this prefix
    const matchingFiles = files.filter(f => f.startsWith(item.prefix + '_') && f.endsWith('.png'));
    if (matchingFiles.length === 0) {
      console.log(`No generated image found for ${item.name}`);
      continue;
    }
    
    // Sort by timestamp to get the newest
    matchingFiles.sort();
    const matchingFile = matchingFiles[matchingFiles.length - 1];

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
        availableQuantity: 150,
        unit: 'pcs',
        image: dbPath,
        status: 'Active',
        minimumStock: 20
      });
      console.log(`Added ${item.name} to DB!`);
    } else {
      await existing.update({ image: dbPath });
      console.log(`Updated ${item.name} image!`);
    }
  }
  console.log('DONE ADDING BAKERY ITEMS!');
  process.exit(0);
}

seedBakery().catch(console.error);
