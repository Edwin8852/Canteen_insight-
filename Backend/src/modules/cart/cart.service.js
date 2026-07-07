import Cart from './cart.model.js';
import CartItem from './cartItem.model.js';
import Product from '../product/product.model.js';
import Combo from '../combo/combo.model.js';
import Customer from '../customer/customer.model.js';
import { AppError } from '../../shared/middlewares/error.middleware.js';

class CartService {
  async getCustomerId(userId) {
    const customer = await Customer.findOne({ where: { userId } });
    if (!customer) throw new AppError('Customer profile not found', 404);
    return customer.id;
  }

  async getCart(userId) {
    const customerId = await this.getCustomerId(userId);
    let cart = await Cart.findOne({
      where: { customerId },
      include: [
        {
          model: CartItem,
          as: 'items',
          include: [
            { model: Product, as: 'product', attributes: ['id', 'productName', 'sellingPrice', 'image', 'availableQuantity', 'status'] },
            { model: Combo, as: 'combo', attributes: ['id', 'comboName', 'price', 'image', 'status'] }
          ]
        }
      ]
    });

    if (!cart) {
      cart = await Cart.create({ customerId });
      cart.items = [];
    }

    return cart;
  }

  async addToCart(userId, data) {
    const customerId = await this.getCustomerId(userId);
    const { productId, comboId, quantity = 1 } = data;
    
    if (!productId && !comboId) {
      throw new AppError('Product or Combo ID is required', 400);
    }

    let cart = await Cart.findOne({ where: { customerId } });
    if (!cart) {
      cart = await Cart.create({ customerId });
    }

    // Check if item already exists in cart
    let cartItem = await CartItem.findOne({
      where: {
        cartId: cart.id,
        ...(productId ? { productId } : { comboId })
      }
    });

    if (cartItem) {
      cartItem.quantity += quantity;
      await cartItem.save();
    } else {
      cartItem = await CartItem.create({
        cartId: cart.id,
        productId: productId || null,
        comboId: comboId || null,
        quantity
      });
    }

    return this.getCart(userId);
  }

  async updateCartItem(userId, itemId, quantity) {
    const customerId = await this.getCustomerId(userId);
    const cartItem = await CartItem.findByPk(itemId, {
      include: [{ model: Cart, as: 'cart' }]
    });

    if (!cartItem || cartItem.cart.customerId !== customerId) {
      throw new AppError('Cart item not found', 404);
    }

    if (quantity <= 0) {
      await cartItem.destroy();
    } else {
      cartItem.quantity = quantity;
      await cartItem.save();
    }

    return this.getCart(userId);
  }

  async removeFromCart(userId, itemId) {
    const customerId = await this.getCustomerId(userId);
    const cartItem = await CartItem.findByPk(itemId, {
      include: [{ model: Cart, as: 'cart' }]
    });

    if (!cartItem || cartItem.cart.customerId !== customerId) {
      throw new AppError('Cart item not found', 404);
    }

    await cartItem.destroy();
    return this.getCart(userId);
  }

  async clearCart(userId) {
    const customerId = await this.getCustomerId(userId);
    const cart = await Cart.findOne({ where: { customerId } });
    if (cart) {
      await CartItem.destroy({ where: { cartId: cart.id } });
    }
    return this.getCart(userId);
  }
}

export default new CartService();
