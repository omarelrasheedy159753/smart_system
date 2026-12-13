// /api/provider/citizen-complaints — complaints sent to this provider
import { authenticateProvider } from '../../middleware/provider.middleware.js';
import { staffRoutes } from '../../../shared/modules/complaints/complaints.routes.js';

export default staffRoutes('provider', authenticateProvider, (req) => req.provider.id);
