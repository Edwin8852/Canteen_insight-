import categoryService from './category.service.js';
import { successResponse } from '../../shared/utils/response.js';

class CategoryController {
  createCategory = async (req, res, next) => {
    try {
      if (req.file) {
        req.body.image = req.file.path.replace(/\\/g, '/');
      }
      const category = await categoryService.createCategory(req.body, req.user.id);
      successResponse(res, 201, 'Category created successfully', category);
    } catch (error) {
      next(error);
    }
  };

  getAllCategories = async (req, res, next) => {
    try {
      const categories = await categoryService.getAllCategories();
      successResponse(res, 200, 'Categories retrieved successfully', categories);
    } catch (error) {
      next(error);
    }
  };

  getStats = async (req, res, next) => {
    try {
      const stats = await categoryService.getStats();
      successResponse(res, 200, 'Category stats retrieved successfully', stats);
    } catch (error) {
      next(error);
    }
  };

  getCategoryById = async (req, res, next) => {
    try {
      const category = await categoryService.getCategoryById(req.params.id);
      successResponse(res, 200, 'Category retrieved successfully', category);
    } catch (error) {
      next(error);
    }
  };

  updateCategory = async (req, res, next) => {
    try {
      if (req.file) {
        req.body.image = req.file.path.replace(/\\/g, '/');
      }
      const category = await categoryService.updateCategory(req.params.id, req.body, req.user.id);
      successResponse(res, 200, 'Category updated successfully', category);
    } catch (error) {
      next(error);
    }
  };

  deleteCategory = async (req, res, next) => {
    try {
      await categoryService.deleteCategory(req.params.id);
      successResponse(res, 200, 'Category deleted successfully');
    } catch (error) {
      next(error);
    }
  };
}

export default new CategoryController();
