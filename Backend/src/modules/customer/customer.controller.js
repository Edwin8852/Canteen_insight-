import customerService from './customer.service.js';
import { successResponse } from '../../shared/utils/response.js';

class CustomerController {
  getAllCustomers = async (req, res, next) => {
    try {
      const customers = await customerService.getAllCustomers();
      successResponse(res, 200, 'Customers retrieved successfully', { customers });
    } catch (error) {
      next(error);
    }
  };

  createCustomer = async (req, res, next) => {
    try {
      const customer = await customerService.createCustomer(req.body, req.user);
      successResponse(res, 201, 'Customer created successfully', { customer });
    } catch (error) {
      next(error);
    }
  };

  getMyOrders = async (req, res, next) => {
    try {
      const orders = await customerService.getMyOrders(req.user.id);
      successResponse(res, 200, 'Orders retrieved successfully', { orders });
    } catch (error) {
      next(error);
    }
  };
  getDashboard = async (req, res, next) => {
    try {
      const data = await customerService.getDashboard(req.user.id);
      successResponse(res, 200, 'Customer dashboard retrieved', data);
    } catch (error) {
      next(error);
    }
  };

  getProfile = async (req, res, next) => {
    try {
      const profile = await customerService.getProfile(req.user.id);
      successResponse(res, 200, 'Profile retrieved', { profile });
    } catch (error) {
      next(error);
    }
  };

  updateProfile = async (req, res, next) => {
    try {
      const profile = await customerService.updateProfile(req.user.id, req.body);
      successResponse(res, 200, 'Profile updated', { profile });
    } catch (error) {
      next(error);
    }
  };
}

export default new CustomerController();
