// citizen/citizen.routes.js — every citizen-portal endpoint (mounted at /api)
import { Router } from 'express';
import authRoutes from './auth/auth.routes.js';
import messagesRoutes from './messages/messages.routes.js';
import menuRoutes from './menu/menu.routes.js';
import transportationRoutes from './transportation/transportation.routes.js';
import cityIssuesRoutes from './city-issues/cityIssues.routes.js';
import servicesRoutes from './services/services.routes.js';
import bookingsRoutes from './bookings/bookings.routes.js';
import complaintsRoutes from './complaints/complaints.routes.js';

const router = Router();

router.use('/auth/citizen', authRoutes);
router.use('/messages', messagesRoutes);
router.use('/menu', menuRoutes);
router.use('/transportation', transportationRoutes);
router.use('/city-issues', cityIssuesRoutes);
router.use('/services', servicesRoutes);
router.use('/bookings', bookingsRoutes);
router.use('/complaints', complaintsRoutes);

export default router;
