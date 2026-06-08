import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import farmRoutes from './routes/farmRoutes.js';
import customerRoutes from './routes/customerRoutes.js';
import serviceRoutes from './routes/serviceRoutes.js';
import ledgerRoutes from './routes/ledgerRoutes.js';
import inventoryRoutes from './routes/inventoryRoutes.js';
import loanRoutes from './routes/loanRoutes.js';
import cropRoutes from './routes/cropRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

// Load environment variables
dotenv.config();

const app = express();

// Enable Cross-Origin Resource Sharing
app.use(cors());

// Parse incoming request payloads in JSON format
app.use(express.json());

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Farm360 API Running'
  });
});

// Register Module Router Paths
app.use('/api/auth', authRoutes);
app.use('/api/farms', farmRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/ledger', ledgerRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/loans', loanRoutes);
app.use('/api/crops', cropRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/notifications', notificationRoutes);

// Fallback Route Middlewares (Must be registered after actual API routes)
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
