// Employee portal API
import employeeRoutes from './modules/employee/employee.routes.js';

export function registerEmployeeRoutes(app) {
  app.use('/api/employee', employeeRoutes);
}
