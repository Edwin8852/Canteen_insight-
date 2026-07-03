import orderService from './order.service.js';
import { successResponse } from '../../shared/utils/response.js';

class OrderController {
  createOrder = async (req, res, next) => {
    try {
      const order = await orderService.createOrder(req.body, req.user.id);
      successResponse(res, 201, 'Order created successfully', order);
    } catch (error) {
      next(error);
    }
  };

  getAllOrders = async (req, res, next) => {
    try {
      const orders = await orderService.getAllOrders();
      successResponse(res, 200, 'Orders retrieved successfully', orders);
    } catch (error) {
      next(error);
    }
  };

  getOrderById = async (req, res, next) => {
    try {
      const order = await orderService.getOrderById(req.params.id);
      successResponse(res, 200, 'Order retrieved successfully', order);
    } catch (error) {
      next(error);
    }
  };
}

export default new OrderController();
