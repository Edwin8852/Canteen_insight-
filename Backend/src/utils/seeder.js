import User from '../modules/auth/auth.model.js';
import { ROLES } from '../shared/constants/roles.js';

export const seedSuperAdmin = async () => {
  try {
    const adminExists = await User.findOne({ where: { role: ROLES.ADMIN } });
    if (!adminExists) {
      await User.create({
        name: 'Super Admin',
        email: 'admin@canteen.com',
        password: 'AdminPassword123!', // In production, this should be an env variable
        role: ROLES.ADMIN,
        phoneNumber: '0000000000'
      });
      console.log('✅ SuperAdmin seeded successfully: admin@canteen.com');
    } else {
      console.log('ℹ️ Admin user already exists. Skipping seeder.');
    }
  } catch (error) {
    console.error('❌ Error seeding SuperAdmin:', error.message);
  }
};
