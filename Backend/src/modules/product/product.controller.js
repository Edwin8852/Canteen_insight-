import productService from './product.service.js';
import { successResponse } from '../../shared/utils/response.js';

import fs from 'fs';
import path from 'path';

class ProductController {
  createProduct = async (req, res, next) => {
    try {
      if (req.file) {
        req.body.image = req.file.path.replace(/\\/g, '/');
      }
      // If parsing numbers from multipart/form-data
      if (req.body.sellingPrice) req.body.sellingPrice = Number(req.body.sellingPrice);
      if (req.body.costPrice) req.body.costPrice = Number(req.body.costPrice);
      if (req.body.availableQuantity) req.body.availableQuantity = Number(req.body.availableQuantity);
      if (req.body.minimumStock) req.body.minimumStock = Number(req.body.minimumStock);

      const product = await productService.createProduct(req.body, req.user.id);
      successResponse(res, 201, 'Product created successfully', product);
    } catch (error) {
      next(error);
    }
  };

  getAllProducts = async (req, res, next) => {
    try {
      const products = await productService.getAllProducts();
      successResponse(res, 200, 'Products retrieved successfully', products);
    } catch (error) {
      next(error);
    }
  };

  getProductStats = async (req, res, next) => {
    try {
      const stats = await productService.getStats();
      successResponse(res, 200, 'Product statistics retrieved successfully', stats);
    } catch (error) {
      next(error);
    }
  };

  getProductById = async (req, res, next) => {
    try {
      const product = await productService.getProductById(req.params.id);
      successResponse(res, 200, 'Product retrieved successfully', product);
    } catch (error) {
      next(error);
    }
  };

  updateProduct = async (req, res, next) => {
    try {
      const existingProduct = await productService.getProductById(req.params.id);
      
      if (req.file) {
        req.body.image = req.file.path.replace(/\\/g, '/');
        
        // Delete old image if it exists
        if (existingProduct && existingProduct.image) {
          const oldImagePath = path.join(process.cwd(), existingProduct.image);
          if (fs.existsSync(oldImagePath)) {
            fs.unlinkSync(oldImagePath);
          }
        }
      }
      
      // If parsing numbers from multipart/form-data
      if (req.body.sellingPrice) req.body.sellingPrice = Number(req.body.sellingPrice);
      if (req.body.costPrice) req.body.costPrice = Number(req.body.costPrice);
      if (req.body.availableQuantity) req.body.availableQuantity = Number(req.body.availableQuantity);
      if (req.body.minimumStock) req.body.minimumStock = Number(req.body.minimumStock);

      const product = await productService.updateProduct(req.params.id, req.body, req.user.id);
      successResponse(res, 200, 'Product updated successfully', product);
    } catch (error) {
      next(error);
    }
  };

  deleteProduct = async (req, res, next) => {
    try {
      await productService.deleteProduct(req.params.id);
      successResponse(res, 200, 'Product deleted successfully');
    } catch (error) {
      next(error);
    }
  };
}

export default new ProductController();
