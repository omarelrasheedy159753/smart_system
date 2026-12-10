import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { errorHandler } from './shared/middleware/error.middleware.js';
import citizenRoutes from './citizen/citizen.routes.js';
import providerRoutes from './provider/provider.routes.js';
import adminRoutes from './admin/admin.routes.js';
import employeeRoutes from './employee/employee.routes.js';
import receiptsRoutes from './shared/receipts/receipts.routes.js';

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));

app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Citizen Portal API is running.' });
});

// One folder per portal: citizen/, provider/, admin/, employee/ — each feature inside has
// its own routes, controller, service and repository. Code used by several portals is in shared/.
app.use('/api', citizenRoutes);            // /api/auth/citizen, /api/bookings, /api/city-issues, ...
app.use('/api/provider', providerRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/employee', employeeRoutes);

// Shared message delivery receipts (all portals)
app.use('/api/receipts', receiptsRoutes);

app.use(errorHandler);

export default app;
