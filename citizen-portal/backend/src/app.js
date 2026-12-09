import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { errorHandler } from './middleware/error.middleware.js';
import authRoutes from './modules/auth/auth.routes.js';
import messagesRoutes from './modules/messages/messages.routes.js';
import menuRoutes from './modules/menu/menu.routes.js';
import transportationRoutes from './modules/transportation/transportation.routes.js';
import cityIssuesRoutes from './modules/city-issues/cityIssues.routes.js';
import servicesRoutes from './modules/services/services.routes.js';
import providerAuthRoutes from './modules/provider-auth/providerAuth.routes.js';
import providerServicesRoutes from './modules/provider-services/providerServices.routes.js';
import providerBusesRoutes from './modules/provider-buses/providerBuses.routes.js';
import providerRoutesRoutes from './modules/provider-routes/providerRoutes.routes.js';
import providerRoundsRoutes from './modules/provider-rounds/providerRounds.routes.js';
import providerDepotsRoutes from './modules/provider-depots/providerDepots.routes.js';
import { citizenBookingsRoutes, providerBookingsRoutes } from './modules/bookings/bookings.routes.js';
import providerEmployeesRoutes from './modules/provider-employees/providerEmployees.routes.js';
import providerTasksRoutes from './modules/provider-tasks/providerTasks.routes.js';
import providerTeamRoutes from './modules/provider-team/providerTeam.routes.js';
import providerIssuesRoutes from './modules/provider-issues/providerIssues.routes.js';
import providerNotificationsRoutes from './modules/provider-notifications/providerNotifications.routes.js';
import employeeRoutes from './modules/employee/employee.routes.js';
import { citizenComplaintsRoutes, providerComplaintsRoutes, adminComplaintsRoutes } from './modules/complaints/complaints.routes.js';
import adminAuthRoutes from './modules/admin-auth/adminAuth.routes.js';
import receiptsRoutes from './modules/receipts/receipts.routes.js';
import { adminProviderMessagesRoutes, providerAdminMessagesRoutes } from './modules/admin-provider-messages/adminProviderMessages.js';
import citizenApprovalsRoutes from './modules/citizen-approvals/citizenApprovals.routes.js';
import adminDashboardRoutes from './modules/admin-dashboard/adminDashboard.routes.js';
import adminNotificationsRoutes from './modules/admin-notifications/adminNotifications.routes.js';
import adminDataRoutes from './modules/admin-data/adminData.routes.js';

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
app.use('/api/transportation', transportationRoutes);
app.use('/api/city-issues', cityIssuesRoutes);
app.use('/api/services', servicesRoutes);
app.use('/api/bookings', citizenBookingsRoutes);
app.use('/api/complaints', citizenComplaintsRoutes);
app.use('/api/employee', employeeRoutes);

// Provider portal
app.use('/api/provider/auth', providerAuthRoutes);
app.use('/api/provider/services', providerServicesRoutes);
app.use('/api/provider/bookings', providerBookingsRoutes);
app.use('/api/provider/employees', providerEmployeesRoutes);
app.use('/api/provider/tasks', providerTasksRoutes);
app.use('/api/provider/team', providerTeamRoutes);
app.use('/api/provider/issues', providerIssuesRoutes);
app.use('/api/provider/notifications', providerNotificationsRoutes);
app.use('/api/provider/citizen-complaints', providerComplaintsRoutes);
app.use('/api/provider/buses', providerBusesRoutes);
app.use('/api/provider/routes', providerRoutesRoutes);
app.use('/api/provider/trips', providerRoundsRoutes);
app.use('/api/provider/depots', providerDepotsRoutes);
app.use('/api/provider/admin-messages', providerAdminMessagesRoutes);

// Admin portal
app.use('/api/admin/auth', adminAuthRoutes);
app.use('/api/admin/dashboard', adminDashboardRoutes);
app.use('/api/admin/notifications', adminNotificationsRoutes);
app.use('/api/admin/complaints', adminComplaintsRoutes);
app.use('/api/admin/provider-messages', adminProviderMessagesRoutes);
app.use('/api/admin/citizen-approvals', citizenApprovalsRoutes);
app.use('/api/admin/data', adminDataRoutes);

// Shared message delivery receipts (all portals)
app.use('/api/receipts', receiptsRoutes);

app.use(errorHandler);

export default app;
