import chefService from './chef.service.js';
import { successResponse } from '../../shared/utils/response.js';

class ChefController {
  getAllChefs = async (req, res, next) => {
    try {
      const chefs = await chefService.getAllChefs();
      successResponse(res, 200, 'Chefs retrieved successfully', { chefs });
    } catch (error) {
      next(error);
    }
  };

  createChef = async (req, res, next) => {
    try {
      const chef = await chefService.createChef(req.body, req.user);
      successResponse(res, 201, 'Chef created successfully', { chef });
    } catch (error) {
      next(error);
    }
  };

  getKitchenQueue = async (req, res, next) => {
    try {
      const queue = await chefService.getKitchenQueue(req.user);
      successResponse(res, 200, 'Kitchen queue retrieved successfully', { queue });
    } catch (error) {
      next(error);
    }
  };
}

export default new ChefController();
