// Admin portal API
import adminAuthRoutes from './modules/auth/adminAuth.routes.js';
import adminDashboardRoutes from './modules/dashboard/adminDashboard.routes.js';
import adminNotificationsRoutes from './modules/notifications/adminNotifications.routes.js';
import complaintsRoutes from './modules/complaints/complaints.routes.js';
import { adminProviderMessagesRoutes } from './modules/provider-messages/providerMessages.routes.js';
import citizenApprovalsRoutes from './modules/citizen-approvals/citizenApprovals.routes.js';
import adminDataRoutes from './modules/data/adminData.routes.js';

export function registerAdminRoutes(app) {
  app.use('/api/admin/auth', adminAuthRoutes);
  app.use('/api/admin/dashboard', adminDashboardRoutes);
  app.use('/api/admin/notifications', adminNotificationsRoutes);
  app.use('/api/admin/complaints', complaintsRoutes);
  app.use('/api/admin/provider-messages', adminProviderMessagesRoutes);
  app.use('/api/admin/citizen-approvals', citizenApprovalsRoutes);
  app.use('/api/admin/data', adminDataRoutes);
}
