import Customer from './customer.model.js';
import User from '../auth/auth.model.js';
import Order from '../order/order.model.js';
import Token from '../token/token.model.js';
import OrderItem from '../order/orderItem.model.js';
import Product from '../product/product.model.js';
import Combo from '../combo/combo.model.js';
import authService from '../auth/auth.service.js';
import crypto from 'crypto';

class CustomerService {
  async getAllCustomers() {
    return await Customer.findAll({
      include: [{ model: User, as: 'user', attributes: ['name', 'email', 'isActive'] }]
    });
  }

  async createCustomer(data, creatorUser) {
    const userData = {
      name: data.name,
      email: data.email,
      phone: data.phone,
      password: data.password,
      role: 'Customer'
    };

    const { user } = await authService.register(userData, creatorUser);

    const customerId = 'CUST-' + crypto.randomBytes(3).toString('hex').toUpperCase();

    const customer = await Customer.create({
      userId: user.id,
      customerId,
      phone: data.phone,
      address: data.address,
      createdBy: creatorUser.id
    });

    return customer;
  }

  async getMyOrders(userId) {
    return await Order.findAll({
      where: { createdBy: userId },
      order: [['createdAt', 'DESC']],
      include: [
        { model: Token, as: 'token' },
        {
          model: OrderItem,
          as: 'items',
          include: [
            { model: Product, as: 'product', attributes: ['productName'] },
            { model: Combo, as: 'combo', attributes: ['comboName'] }
          ]
        }
      ]
    });
  }
  async getDashboard(userId) {
    const orders = await this.getMyOrders(userId);
    const pendingOrders = orders.filter(o => o.status === 'Pending').length;
    const completedOrders = orders.filter(o => o.status === 'Completed').length;
    
    // Find active token
    const activeOrder = orders.find(o => ['Accepted', 'Preparing', 'Ready'].includes(o.status));
    
    // Get active combos
    const activeCombos = await Combo.findAll({ where: { status: 'Active' }, limit: 5 });
    
    // Get popular products
    const popularProducts = await Product.findAll({ where: { status: 'Active' }, limit: 6 });

    return {
      activeToken: activeOrder?.token || null,
      activeOrder: activeOrder || null,
      pendingOrders,
      completedOrders,
      recentOrders: orders.slice(0, 3),
      activeCombos,
      popularProducts
    };
  }

  async getProfile(userId) {
    const customer = await Customer.findOne({
      where: { userId },
      include: [{ model: User, as: 'user', attributes: ['name', 'email', 'phone'] }]
    });
    return customer;
  }

  async updateProfile(userId, data) {
    const customer = await Customer.findOne({ where: { userId } });
    if (customer) {
      if (data.address) customer.address = data.address;
      await customer.save();
    }
    
    const user = await User.findByPk(userId);
    if (user) {
      if (data.name) user.name = data.name;
      await user.save();
    }
    
    return this.getProfile(userId);
  }
}

export default new CustomerService();
