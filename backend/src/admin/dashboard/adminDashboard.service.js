// admin/dashboard/adminDashboard.service.js
import { getDashboard } from './adminDashboard.repository.js';

export const loadDashboard = () => getDashboard();
