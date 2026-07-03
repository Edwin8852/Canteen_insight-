import tokenService from './token.service.js';
import { successResponse } from '../../shared/utils/response.js';

class TokenController {
  // Manual endpoint to test token generation before Order module is ready
  generateToken = async (req, res, next) => {
    try {
      const token = await tokenService.generateToken();
      successResponse(res, 201, 'Token generated successfully', token);
    } catch (error) {
      next(error);
    }
  };

  getTokensByDate = async (req, res, next) => {
    try {
      const { date } = req.query;
      const tokens = await tokenService.getTokensByDate(date);
      successResponse(res, 200, 'Tokens retrieved successfully', tokens);
    } catch (error) {
      next(error);
    }
  };

  updateTokenStatus = async (req, res, next) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const token = await tokenService.updateTokenStatus(id, status);
      successResponse(res, 200, 'Token status updated', token);
    } catch (error) {
      next(error);
    }
  };
}

export default new TokenController();
