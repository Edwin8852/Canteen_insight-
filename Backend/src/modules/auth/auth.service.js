import User from './auth.model.js';
import { hashPassword, comparePassword } from '../../shared/utils/bcrypt.js';
import { generateToken } from '../../shared/utils/jwt.js';
import { AppError } from '../../shared/middlewares/error.middleware.js';

class AuthService {
  /**
   * Register a new user
   */
  async register(userData) {
    const existingUser = await User.findOne({ where: { email: userData.email } });
    
    if (existingUser) {
      throw new AppError('Email already in use', 400);
    }

    const hashedPassword = await hashPassword(userData.password);
    
    const newUser = await User.create({
      name: userData.name,
      email: userData.email,
      password: hashedPassword,
      role: userData.role,
    });

    const token = generateToken({ id: newUser.id, role: newUser.role });

    const userResponse = newUser.toJSON();
    delete userResponse.password;

    return { user: userResponse, token };
  }

  /**
   * Login user
   */
  async login(email, password) {
    const user = await User.findOne({ where: { email } });
    
    if (!user || !user.isActive) {
      throw new AppError('Invalid email or password', 401);
    }

    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      throw new AppError('Invalid email or password', 401);
    }

    const token = generateToken({ id: user.id, role: user.role });

    const userResponse = user.toJSON();
    delete userResponse.password;

    return { user: userResponse, token };
  }
}

export default new AuthService();
