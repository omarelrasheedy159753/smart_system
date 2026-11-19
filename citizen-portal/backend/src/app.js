import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { errorHandler } from './middleware/error.middleware.js';
import authRoutes from './modules/auth/auth.routes.js';
import messagesRoutes from './modules/messages/messages.routes.js';
import menuRoutes from './modules/menu/menu.routes.js';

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

app.use('/api/auth/citizen', authRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/menu', menuRoutes);

app.use(errorHandler);

export default app;
