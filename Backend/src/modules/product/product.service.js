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
