// provider/provider.routes.js — every provider-portal endpoint (mounted at /api/provider)
import { Router } from 'express';
import authRoutes from './auth/providerAuth.routes.js';
import servicesRoutes from './services/providerServices.routes.js';
import bookingsRoutes from './bookings/bookings.routes.js';
import employeesRoutes from './employees/providerEmployees.routes.js';
import tasksRoutes from './tasks/providerTasks.routes.js';
import teamRoutes from './team/providerTeam.routes.js';
import issuesRoutes from './issues/providerIssues.routes.js';
import notificationsRoutes from './notifications/providerNotifications.routes.js';
import complaintsRoutes from './complaints/complaints.routes.js';
import busesRoutes from './buses/providerBuses.routes.js';
import routesRoutes from './routes/providerRoutes.routes.js';
import tripsRoutes from './trips/providerRounds.routes.js';
import depotsRoutes from './depots/providerDepots.routes.js';
import adminMessagesRoutes from './admin-messages/providerAdminMessages.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/services', servicesRoutes);
router.use('/bookings', bookingsRoutes);
router.use('/employees', employeesRoutes);
router.use('/tasks', tasksRoutes);
router.use('/team', teamRoutes);
router.use('/issues', issuesRoutes);
router.use('/notifications', notificationsRoutes);
router.use('/citizen-complaints', complaintsRoutes);
router.use('/buses', busesRoutes);
router.use('/routes', routesRoutes);
router.use('/trips', tripsRoutes);
router.use('/depots', depotsRoutes);
router.use('/admin-messages', adminMessagesRoutes);

export default router;
