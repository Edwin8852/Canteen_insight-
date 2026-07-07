import authService from './auth.service.js';
import { successResponse } from '../../shared/utils/response.js';

class AuthController {
  register = async (req, res, next) => {
    try {
      const { user, token } = await authService.register(req.body, req.user);
      successResponse(res, 201, 'User registered successfully', { user, token });
    } catch (error) {
      next(error);
    }
  };

  login = async (req, res, next) => {
    try {
      const { identifier, password } = req.body;
      const { user, token } = await authService.login(identifier, password);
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

  getAllUsers = async (req, res, next) => {
    try {
      const users = await authService.getAllUsers();
      successResponse(res, 200, 'Users retrieved successfully', { users });
    } catch (error) {
      next(error);
    }
  };
  changePassword = async (req, res, next) => {
    try {
      const { newPassword } = req.body;
      if (!newPassword) {
        return res.status(400).json({ success: false, message: 'New password is required' });
      }
      await authService.changePassword(req.user.id, newPassword);
      successResponse(res, 200, 'Password changed successfully', null);
    } catch (error) {
      next(error);
    }
  };
}

export default new AuthController();
