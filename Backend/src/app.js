import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { errorHandler, notFoundHandler } from './shared/middlewares/error.middleware.js';

const app = express();

// Middlewares
app.use(cors());
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve static images
app.use('/uploads', express.static(path.join(__dirname, '../../uploads')));

// Serve static files (uploads)
app.use('/uploads', express.static('uploads'));

// Base Route
app.get('/', (req, res) => {
  res.status(200).json({ message: 'Welcome to Canteen Insight API' });
});

// API Routes
import authRoutes from './modules/auth/auth.routes.js';
import categoryRoutes from './modules/category/category.routes.js';
import productRoutes from './modules/product/product.routes.js';
import inventoryRoutes from './modules/inventory/inventory.routes.js';
import productionRoutes from './modules/production/production.routes.js';
import comboRoutes from './modules/combo/combo.routes.js';
import tokenRoutes from './modules/token/token.routes.js';
import orderRoutes from './modules/order/order.routes.js';
import paymentRoutes from './modules/payment/payment.routes.js';
import salesRoutes from './modules/sales/sales.routes.js';
import reportRoutes from './modules/report/report.routes.js';
import dashboardRoutes from './modules/dashboard/dashboard.routes.js';
import notificationRoutes from './modules/notification/notification.routes.js';
import analyticsRoutes from './modules/analytics/analytics.routes.js';
import settingsRoutes from './modules/settings/settings.routes.js';
import uploadRoutes from './modules/upload/upload.routes.js';

import chefRoutes from './modules/chef/chef.routes.js';
import customerRoutes from './modules/customer/customer.routes.js';
import cartRoutes from './modules/cart/cart.routes.js';
import kitchenRoutes from './modules/kitchen/kitchen.routes.js';

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/production', productionRoutes);
app.use('/api/combos', comboRoutes);
app.use('/api/tokens', tokenRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/sales', salesRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/chef', chefRoutes);
app.use('/api/customer', customerRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/kitchen', kitchenRoutes);

// Error Handling Middlewares
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
