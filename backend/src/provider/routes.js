// Provider portal API
import providerAuthRoutes from './modules/auth/providerAuth.routes.js';
import providerServicesRoutes from './modules/services/providerServices.routes.js';
import bookingsRoutes from './modules/bookings/bookings.routes.js';
import providerEmployeesRoutes from './modules/employees/providerEmployees.routes.js';
import providerTasksRoutes from './modules/tasks/providerTasks.routes.js';
import providerTeamRoutes from './modules/team/providerTeam.routes.js';
import providerIssuesRoutes from './modules/issues/providerIssues.routes.js';
import providerNotificationsRoutes from './modules/notifications/providerNotifications.routes.js';
import complaintsRoutes from './modules/complaints/complaints.routes.js';
import providerBusesRoutes from './modules/buses/providerBuses.routes.js';
import providerRoutesRoutes from './modules/routes/providerRoutes.routes.js';
import providerRoundsRoutes from './modules/rounds/providerRounds.routes.js';
import providerDepotsRoutes from './modules/depots/providerDepots.routes.js';
import { providerAdminMessagesRoutes } from './modules/admin-messages/adminMessages.routes.js';

export function registerProviderRoutes(app) {
  app.use('/api/provider/auth', providerAuthRoutes);
  app.use('/api/provider/services', providerServicesRoutes);
  app.use('/api/provider/bookings', bookingsRoutes);
  app.use('/api/provider/employees', providerEmployeesRoutes);
  app.use('/api/provider/tasks', providerTasksRoutes);
  app.use('/api/provider/team', providerTeamRoutes);
  app.use('/api/provider/issues', providerIssuesRoutes);
  app.use('/api/provider/notifications', providerNotificationsRoutes);
  app.use('/api/provider/citizen-complaints', complaintsRoutes);
  app.use('/api/provider/buses', providerBusesRoutes);
  app.use('/api/provider/routes', providerRoutesRoutes);
  app.use('/api/provider/trips', providerRoundsRoutes);
  app.use('/api/provider/depots', providerDepotsRoutes);
  app.use('/api/provider/admin-messages', providerAdminMessagesRoutes);
}
