// /api/admin/complaints — city administration
import { authenticateAdmin } from '../../middleware/admin.middleware.js';
import { staffRoutes } from '../../../shared/modules/complaints/complaints.routes.js';

export default staffRoutes('admin', authenticateAdmin, (req) => req.admin.id);
