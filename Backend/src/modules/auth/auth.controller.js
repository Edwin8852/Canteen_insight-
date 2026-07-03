import authService from './auth.service.js';
import { successResponse } from '../../shared/utils/response.js';

class AuthController {
  register = async (req, res, next) => {
    try {
      const { user, token } = await authService.register(req.body);
      successResponse(res, 201, 'User registered successfully', { user, token });
    } catch (error) {
      next(error);
    }
  };

  login = async (req, res, next) => {
    try {
      const { email, password } = req.body;
      const { user, token } = await authService.login(email, password);
      successResponse(res, 200, 'Login successful', { user, token });
    } catch (error) {
      next(error);
    }
  };

  logout = async (req, res, next) => {
    try {
      // In a stateless JWT approach, logout is usually handled client-side by deleting the token.
      // If we used refresh tokens or a token blacklist, we would handle it here.
      successResponse(res, 200, 'Logout successful');
    } catch (error) {
      next(error);
    }
  };
  
  getProfile = async (req, res, next) => {
    try {
      // req.user is set by auth middleware
      successResponse(res, 200, 'User profile fetched', { user: req.user });
    } catch (error) {
      next(error);
    }
  };
}

export default new AuthController();
