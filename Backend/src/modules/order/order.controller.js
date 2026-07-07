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

  getChefOrders = async (req, res, next) => {
    try {
      const orders = await orderService.getChefOrders(req.user.id);
      successResponse(res, 200, 'Chef orders retrieved successfully', orders);
    } catch (error) {
      next(error);
    }
  };

  getOrderById = async (req, res, next) => {
    try {
      const order = await orderService.getOrderById(req.params.id);
      successResponse(res, 200, 'Order retrieved successfully', { order });
    } catch (error) {
      next(error);
    }
  };

  acceptOrder = async (req, res, next) => {
    try {
      const order = await orderService.acceptOrder(req.params.id);
      successResponse(res, 200, 'Order accepted successfully', { order });
    } catch (error) {
      next(error);
    }
  };

  rejectOrder = async (req, res, next) => {
    try {
      const order = await orderService.rejectOrder(req.params.id);
      successResponse(res, 200, 'Order rejected successfully', { order });
    } catch (error) {
      next(error);
    }
  };

  assignChef = async (req, res, next) => {
    try {
      const order = await orderService.assignChef(req.params.id, req.body.chefId);
      successResponse(res, 200, 'Chef assigned successfully', { order });
    } catch (error) {
      next(error);
    }
  };

  updateOrderStatus = async (req, res, next) => {
    try {
      const order = await orderService.updateOrderStatus(req.params.id, req.body.status);
      successResponse(res, 200, 'Order status updated successfully', { order });
    } catch (error) {
      next(error);
    }
  };

  startPreparing = async (req, res, next) => {
    try {
      const order = await orderService.startPreparing(req.params.id, req.app);
      successResponse(res, 200, 'Order preparation started', { order });
    } catch (error) {
      next(error);
    }
  };

  markReady = async (req, res, next) => {
    try {
      const order = await orderService.markReady(req.params.id, req.app);
      successResponse(res, 200, 'Order marked as ready', { order });
    } catch (error) {
      next(error);
    }
  };

  delayOrder = async (req, res, next) => {
    try {
      const delayMinutes = req.body.delayMinutes || 5; 
      const order = await orderService.delayOrder(req.params.id, delayMinutes, req.app);
      successResponse(res, 200, `Order delayed by ${delayMinutes} minutes`, { order });
    } catch (error) {
      next(error);
    }
  };

  pauseOrder = async (req, res, next) => {
    try {
      const order = await orderService.pauseOrder(req.params.id, req.app);
      successResponse(res, 200, 'Order paused', { order });
    } catch (error) {
      next(error);
    }
  };

  resumeOrder = async (req, res, next) => {
    try {
      const order = await orderService.resumeOrder(req.params.id, req.app);
      successResponse(res, 200, 'Order resumed', { order });
    } catch (error) {
      next(error);
    }
  };
}

export default new OrderController();
