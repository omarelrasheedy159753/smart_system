import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { errorHandler } from './shared/middleware/error.middleware.js';
import receiptsRoutes from './shared/modules/receipts/receipts.routes.js';
import { registerCitizenRoutes } from './citizen/routes.js';
import { registerProviderRoutes } from './provider/routes.js';
import { registerAdminRoutes } from './admin/routes.js';
import { registerEmployeeRoutes } from './employee/routes.js';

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

// One folder per portal: src/citizen, src/provider, src/admin, src/employee
registerCitizenRoutes(app);
registerProviderRoutes(app);
registerAdminRoutes(app);
registerEmployeeRoutes(app);

// Shared message delivery receipts (all portals)
app.use('/api/receipts', receiptsRoutes);

app.use(errorHandler);

export default app;
