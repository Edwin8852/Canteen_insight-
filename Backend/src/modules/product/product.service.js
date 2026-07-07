import Product from './product.model.js';
import Category from '../category/category.model.js';
import { AppError } from '../../shared/middlewares/error.middleware.js';

class ProductService {
  async createProduct(data, userId) {
    // Check if category exists
    const category = await Category.findByPk(data.categoryId);
    if (!category) {
      throw new AppError('Category not found', 404);
    }

    // Check if product with same name exists in the same category
    const existingProduct = await Product.findOne({
      where: {
        productName: data.productName,
        categoryId: data.categoryId
      }
    });

    if (existingProduct) {
      throw new AppError('Product already exists in this category', 400);
    }

    const product = await Product.create({
      ...data,
      createdBy: userId,
      updatedBy: userId
    });

    return product;
  }

  async getAllProducts() {
    return await Product.findAll({
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'categoryName']
        }
      ],
      order: [['createdAt', 'DESC']]
    });
  }

  async getStats() {
    const totalProducts = await Product.count();
    const activeProducts = await Product.count({ where: { status: 'Active' } });
    const inactiveProducts = await Product.count({ where: { status: 'Inactive' } });
    
    // Using simple iteration or sequelize literal to find low stock. 
    // Wait, the minimumStock column is compared with availableQuantity.
    // Using a direct string query for the condition:
    const { sequelize } = await import('../../config/db.js');
    const lowStockProducts = await Product.count({
      where: sequelize.where(sequelize.col('availableQuantity'), '<=', sequelize.col('minimumStock'))
    });

    return {
      totalProducts,
      activeProducts,
      inactiveProducts,
      lowStockProducts
    };
  }

  async getProductById(id) {
    const product = await Product.findByPk(id, {
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'categoryName']
        }
      ]
    });

    if (!product) {
      throw new AppError('Product not found', 404);
    }
    return product;
  }

  async updateProduct(id, data, userId) {
    const product = await this.getProductById(id);

    if (data.categoryId && data.categoryId !== product.categoryId) {
      const category = await Category.findByPk(data.categoryId);
      if (!category) {
        throw new AppError('Category not found', 404);
      }
    }

    await product.update({
      ...data,
      updatedBy: userId
    });

    return product;
  }

  async deleteProduct(id) {
    const product = await this.getProductById(id);
    await product.destroy();
    return true;
  }
}

export default new ProductService();
