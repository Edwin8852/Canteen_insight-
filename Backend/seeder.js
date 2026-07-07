import fs from 'fs';
import https from 'https';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const downloadImage = (url, filepath) => {
  return new Promise((resolve, reject) => {
    const options = {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
    };
    https.get(url, options, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        return downloadImage(res.headers.location, filepath).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        return reject(new Error(`Failed to get '${url}' (${res.statusCode})`));
      }
      const file = fs.createWriteStream(filepath);
      res.pipe(file);
      file.on('finish', () => {
        file.close(resolve);
      });
    }).on('error', (err) => {
      fs.unlink(filepath, () => reject(err));
    });
  });
};

const productsToSeed = [
  { name: 'Samosa', price: 15, cost: 8, url: 'https://upload.wikimedia.org/wikipedia/commons/c/c8/Samosa_dish.jpg' },
  { name: 'Masala Dosa', price: 65, cost: 35, url: 'https://upload.wikimedia.org/wikipedia/commons/9/9f/Dosa_and_ghee.jpg' },
  { name: 'Filter Coffee', price: 25, cost: 12, url: 'https://upload.wikimedia.org/wikipedia/commons/f/fc/Filter_Coffee.JPG' },
  { name: 'South Indian Thali', price: 120, cost: 70, url: 'https://upload.wikimedia.org/wikipedia/commons/5/58/South_Indian_Thali.jpg' },
  { name: 'Idli Sambar', price: 40, cost: 20, url: 'https://upload.wikimedia.org/wikipedia/commons/1/11/Idli_Sambar.JPG' },
  { name: 'Paneer Butter Masala', price: 150, cost: 80, url: 'https://upload.wikimedia.org/wikipedia/commons/3/3d/Paneer_Butter_Masala_Recipe.jpg' },
  { name: 'Medu Vada', price: 35, cost: 18, url: 'https://upload.wikimedia.org/wikipedia/commons/0/05/Medu_vada_with_sambar_and_chutney.jpg' },
  { name: 'Masala Chai', price: 20, cost: 10, url: 'https://upload.wikimedia.org/wikipedia/commons/0/04/Masala_Chai.JPG' },
  { name: 'Puri Bhaji', price: 60, cost: 30, url: 'https://upload.wikimedia.org/wikipedia/commons/b/b5/Puri_bhaji.jpg' },
  { name: 'Gulab Jamun', price: 40, cost: 15, url: 'https://upload.wikimedia.org/wikipedia/commons/c/c6/Gulab_jamun_%28dessert%29.jpg' }
];

async function seed() {
  const initModels = (await import('./src/models/initModels.js')).default;
  const { sequelize } = await import('./src/config/db.js');
  initModels(sequelize);
  
  const Category = (await import('./src/modules/category/category.model.js')).default;
  const Product = (await import('./src/modules/product/product.model.js')).default;
  
  // Find a category (Snacks or default)
  let category = await Category.findOne();
  if (!category) {
    category = await Category.create({ categoryName: 'Food & Beverages', unit: 'pcs' });
  }

  const uploadDir = path.join(__dirname, 'public', 'uploads', 'products');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  for (const item of productsToSeed) {
    const filename = item.name.toLowerCase().replace(/\s+/g, '_') + '.jpg';
    const filepath = path.join(uploadDir, filename);
    const dbPath = 'uploads/products/' + filename;
    
    console.log(`Downloading ${item.name}...`);
    try {
      await downloadImage(item.url, filepath);
      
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
    } catch (e) {
      console.error(`Failed for ${item.name}:`, e.message);
    }
  }
  console.log('DONE!');
  process.exit(0);
}

seed().catch(console.error);
