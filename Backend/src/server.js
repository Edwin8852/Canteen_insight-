import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import { sequelize } from './config/db.js';
import { seedSuperAdmin } from './utils/seeder.js';
import { seedMockData } from './utils/mockSeeder.js';
import initModels from './models/initModels.js';
import { createServer } from 'http';
import { Server } from 'socket.io';

const PORT = process.env.PORT || 5000;

const server = createServer(app);

// Initialize Socket.IO
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Set io instance to app to use it in controllers
app.set('io', io);

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const startServer = async () => {
  try {
    // Authenticate Database
    await sequelize.authenticate();
    console.log('Database connected successfully.');

    // Initialize Models
    initModels(sequelize);

    // Sync Database
    await sequelize.sync({ alter: true });
    console.log('Database synced properly with alter: true.');

    // Seed Data
    await seedSuperAdmin();
    await seedMockData(); // Auto-populate frontend dashboard

    server.listen(PORT, () => {
      console.log(`Server is running in ${process.env.NODE_ENV} mode on port ${PORT}`);
    });
  } catch (error) {
    console.error('Unable to connect to the database or start the server:', error);
    process.exit(1);
  }
};

startServer();
