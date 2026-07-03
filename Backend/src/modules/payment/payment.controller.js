import paymentService from './payment.service.js';
import { successResponse } from '../../shared/utils/response.js';

class PaymentController {
  processPayment = async (req, res, next) => {
    try {
      console.log("Payment Request:", req.body);
      const payment = await paymentService.processPayment(req.body, req.user.id);
      console.log("Payment Created:", payment.id);
      successResponse(res, 201, 'Payment processed successfully', payment);
    } catch (error) {
      console.error("PAYMENT PROCESS ERROR:", error);
      next(error);
    }
  };

  getPaymentByOrder = async (req, res, next) => {
    try {
      const payment = await paymentService.getPaymentsByOrderId(req.params.orderId);
      successResponse(res, 200, 'Payment retrieved successfully', payment);
    } catch (error) {
      next(error);
    }
  };

  getAllPayments = async (req, res, next) => {
    try {
      const payments = await paymentService.getAllPayments();
      successResponse(res, 200, 'Payments retrieved successfully', payments);
    } catch (error) {
      next(error);
    }
  };
}

export default new PaymentController();
