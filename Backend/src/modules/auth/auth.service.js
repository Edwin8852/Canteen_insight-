import User from './auth.model.js';
import { hashPassword, comparePassword } from '../../shared/utils/bcrypt.js';
import { generateToken } from '../../shared/utils/jwt.js';
import { AppError } from '../../shared/middlewares/error.middleware.js';
import { Op } from 'sequelize';

class AuthService {
  /**
   * Register a new user
   */
  async register(userData, creatorUser) {
    if (!creatorUser) {
      throw new AppError('Unauthorized to create users', 401);
    }

    const { role } = userData;

    // RBAC Validation
    if (creatorUser.role === 'Staff') {
      if (role !== 'Customer') {
        throw new AppError('Staff can only create Customers', 403);
      }
    } else if (creatorUser.role === 'Admin') {
      if (!['Staff', 'Chef', 'Customer'].includes(role)) {
        throw new AppError('Invalid role assignment', 400);
      }
    } else {
      throw new AppError('You do not have permission to create users', 403);
    }

    const existingUser = await User.findOne({ where: { email: userData.email } });
    
    if (existingUser) {
      throw new AppError('Email already in use', 400);
    }

    const hashedPassword = await hashPassword(userData.password);
    
    const newUser = await User.create({
      name: userData.name,
      email: userData.email,
      phone: userData.phone || null,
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
  async login(identifier, password) {
    console.log('--- LOGIN DEBUG START ---');
    console.log('Identifier received:', identifier);
    console.log('Password received:', password);

    const user = await User.findOne({ 
      where: { 
        [Op.or]: [
          { email: identifier },
          { phone: identifier }
        ]
      } 
    });
    
    if (!user) {
      console.log('Result: User NOT FOUND in database');
      throw new AppError('Invalid email or password', 401);
    }
    
    console.log('Result: User FOUND');
    console.log('User Role:', user.role);
    console.log('User isActive:', user.isActive);

    if (!user.isActive) {
      console.log('Result: User is inactive');
      throw new AppError('Invalid email or password', 401);
    }

    const isPasswordValid = await comparePassword(password, user.password);
    console.log('Password comparison result:', isPasswordValid);

    if (!isPasswordValid) {
      throw new AppError('Invalid email or password', 401);
    }

    const token = generateToken({ id: user.id, role: user.role });
    console.log('JWT generated successfully');
    console.log('--- LOGIN DEBUG END ---');

    const userResponse = user.toJSON();
    delete userResponse.password;

    return { user: userResponse, token };
  }

  async changePassword(userId, newPassword) {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    
    const hashedPassword = await hashPassword(newPassword);
    user.password = hashedPassword;
    user.isFirstLogin = false;
    await user.save();
    
    return true;
  }

  async getAllUsers() {
    const users = await User.findAll({
      attributes: ['id', 'name', 'email', 'role', 'isActive', 'createdAt']
    });
    return users;
  }
}

export default new AuthService();
