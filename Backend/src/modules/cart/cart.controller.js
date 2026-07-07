import cartService from './cart.service.js';
import { successResponse } from '../../shared/utils/response.js';

class CartController {
  getCart = async (req, res, next) => {
    try {
      const cart = await cartService.getCart(req.user.id);
      successResponse(res, 200, 'Cart retrieved successfully', { cart });
    } catch (error) {
      next(error);
    }
  };

  addToCart = async (req, res, next) => {
    try {
      const cart = await cartService.addToCart(req.user.id, req.body);
      successResponse(res, 200, 'Item added to cart', { cart });
    } catch (error) {
      next(error);
    }
  };

  updateCartItem = async (req, res, next) => {
    try {
      const { quantity } = req.body;
      const cart = await cartService.updateCartItem(req.user.id, req.params.id, quantity);
      successResponse(res, 200, 'Cart updated', { cart });
    } catch (error) {
      next(error);
    }
  };

  removeFromCart = async (req, res, next) => {
    try {
      const cart = await cartService.removeFromCart(req.user.id, req.params.id);
      successResponse(res, 200, 'Item removed from cart', { cart });
    } catch (error) {
      next(error);
    }
  };

  clearCart = async (req, res, next) => {
    try {
      const cart = await cartService.clearCart(req.user.id);
      successResponse(res, 200, 'Cart cleared', { cart });
    } catch (error) {
      next(error);
    }
  };
}

export default new CartController();
