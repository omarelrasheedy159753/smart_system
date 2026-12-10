// admin/admin.routes.js — every admin-portal endpoint (mounted at /api/admin)
import { Router } from 'express';
import authRoutes from './auth/adminAuth.routes.js';
import dashboardRoutes from './dashboard/adminDashboard.routes.js';
import notificationsRoutes from './notifications/adminNotifications.routes.js';
import complaintsRoutes from './complaints/complaints.routes.js';
import providerMessagesRoutes from './provider-messages/adminProviderMessages.routes.js';
import citizenApprovalsRoutes from './citizen-approvals/citizenApprovals.routes.js';
import providersRoutes from './providers/providers.routes.js';
import citizensRoutes from './citizens/citizens.routes.js';
import bookingsRoutes from './bookings/bookings.routes.js';
import issuesRoutes from './issues/issues.routes.js';
import { transportRoutes, transitRoutes } from './transport/transport.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/notifications', notificationsRoutes);
router.use('/complaints', complaintsRoutes);
router.use('/provider-messages', providerMessagesRoutes);
router.use('/citizen-approvals', citizenApprovalsRoutes);
// Directory and overview pages (the admin portal calls these under /api/admin/data)
router.use('/data/providers', providersRoutes);
router.use('/data/citizens', citizensRoutes);
router.use('/data/bookings', bookingsRoutes);
router.use('/data/issues', issuesRoutes);
router.use('/data/transport', transportRoutes);
router.use('/data/transit', transitRoutes);

export default router;
