import Token from './token.model.js';
import Order from '../order/order.model.js';
import OrderItem from '../order/orderItem.model.js';
import { AppError } from '../../shared/middlewares/error.middleware.js';
import { Op } from 'sequelize';

class TokenService {
  /**
   * Generates a new sequential token for today.
   * If the first token of the day, starts at 1 (or 101 based on preference).
   */
  async generateToken(orderId = null, transaction = null) {
    const today = new Date().toISOString().split('T')[0];

    // Find the max token number for today
    const maxToken = await Token.max('tokenNumber', {
      where: { date: today },
      transaction
    });

    // Start at 101 if no tokens today, otherwise increment
    const nextTokenNumber = maxToken ? maxToken + 1 : 101;

    const token = await Token.create({
      tokenNumber: nextTokenNumber,
      orderId,
      date: today
    }, { transaction });

    return token;
  }

  async getTokensByDate(date) {
    const targetDate = date || new Date().toISOString().split('T')[0];
    return await Token.findAll({
      where: { date: targetDate },
      order: [['tokenNumber', 'ASC']],
      include: [
        {
          model: Order,
          as: 'order',
          include: [
            {
              model: OrderItem,
              as: 'items'
            }
          ]
        }
      ]
    });
  }

  async updateTokenStatus(tokenId, status) {
    const token = await Token.findByPk(tokenId);
    if (!token) {
      throw new AppError('Token not found', 404);
    }

    await token.update({ status });
    
    // Phase 14 Notification logic could trigger here if status == READY
    
    return token;
  }
}

export default new TokenService();
