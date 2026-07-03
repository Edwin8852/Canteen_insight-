import Category from './category.model.js';
import { AppError } from '../../shared/middlewares/error.middleware.js';

class CategoryService {
  async createCategory(data, userId) {
    const existingCategory = await Category.findOne({ where: { categoryName: data.categoryName } });
    if (existingCategory) {
      throw new AppError('Category with this name already exists', 400);
    }

    const category = await Category.create({
      ...data,
      createdBy: userId,
      updatedBy: userId
    });

    return category;
  }

  async getAllCategories() {
    return await Category.findAll({
      order: [['createdAt', 'DESC']]
    });
  }

  async getCategoryById(id) {
    const category = await Category.findByPk(id);
    if (!category) {
      throw new AppError('Category not found', 404);
    }
    return category;
  }

  async updateCategory(id, data, userId) {
    const category = await this.getCategoryById(id);

    if (data.categoryName && data.categoryName !== category.categoryName) {
      const existingCategory = await Category.findOne({ where: { categoryName: data.categoryName } });
      if (existingCategory) {
        throw new AppError('Category with this name already exists', 400);
      }
    }

    await category.update({
      ...data,
      updatedBy: userId
    });

    return category;
  }

  async deleteCategory(id) {
    const category = await this.getCategoryById(id);
    // Note: We might want to check if any products are linked to this category before deleting.
    await category.destroy();
    return true;
  }
}

export default new CategoryService();
