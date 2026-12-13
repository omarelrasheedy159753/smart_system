// Citizen portal API
import authRoutes from './modules/auth/auth.routes.js';
import messagesRoutes from './modules/messages/messages.routes.js';
import menuRoutes from './modules/menu/menu.routes.js';
import transportationRoutes from './modules/transportation/transportation.routes.js';
import cityIssuesRoutes from './modules/city-issues/cityIssues.routes.js';
import servicesRoutes from './modules/services/services.routes.js';
import bookingsRoutes from './modules/bookings/bookings.routes.js';
import complaintsRoutes from './modules/complaints/complaints.routes.js';

export function registerCitizenRoutes(app) {
  app.use('/api/auth/citizen', authRoutes);
  app.use('/api/messages', messagesRoutes);
  app.use('/api/menu', menuRoutes);
  app.use('/api/transportation', transportationRoutes);
  app.use('/api/city-issues', cityIssuesRoutes);
  app.use('/api/services', servicesRoutes);
  app.use('/api/bookings', bookingsRoutes);
  app.use('/api/complaints', complaintsRoutes);
}
