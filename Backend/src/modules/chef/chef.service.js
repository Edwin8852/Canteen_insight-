import Chef from './chef.model.js';
import User from '../auth/auth.model.js';
import Order from '../order/order.model.js';
import Token from '../token/token.model.js';
import OrderItem from '../order/orderItem.model.js';
import Product from '../product/product.model.js';
import Combo from '../combo/combo.model.js';
import { AppError } from '../../shared/middlewares/error.middleware.js';
import authService from '../auth/auth.service.js';
import crypto from 'crypto';

class ChefService {
  async getAllChefs() {
    return await Chef.findAll({
      include: [{ model: User, as: 'user', attributes: ['name', 'email', 'isActive'] }]
    });
  }

  async createChef(data, creatorUser) {
    // Register user first via auth service
    const userData = {
      name: data.name,
      email: data.email,
      password: data.password,
      role: 'Chef'
    };

    const { user } = await authService.register(userData, creatorUser);

    const employeeId = 'CHEF-' + crypto.randomBytes(3).toString('hex').toUpperCase();

    const chef = await Chef.create({
      userId: user.id,
      employeeId,
      phone: data.phone,
      shift: data.shift || 'Morning',
      experience: data.experience || 0,
      specialization: data.specialization,
      createdBy: creatorUser.id
    });

    return chef;
  }

  async getKitchenQueue(user) {
    let orderWhereClause = {};
    
    // If the user is a Chef, only show orders assigned to them
    if (user && user.role === 'Chef') {
      const chef = await Chef.findOne({ where: { userId: user.id } });
      if (chef) {
        orderWhereClause.assignedChefId = chef.id;
      }
    }

    // Fetch tokens/orders that are Waiting, Preparing, or Ready
    return await Token.findAll({
      where: {
        status: ['Waiting', 'Preparing', 'Ready']
      },
      order: [['createdAt', 'ASC']],
      include: [
        {
          model: Order,
          as: 'order',
          where: orderWhereClause, // Apply the assignedChefId filter here
          include: [
            {
              model: OrderItem,
              as: 'items',
              include: [
                { model: Product, as: 'product', attributes: ['productName', 'image'] },
                { model: Combo, as: 'combo', attributes: ['comboName', 'image'] }
              ]
            }
          ]
        }
      ]
    });
  }
}

export default new ChefService();
