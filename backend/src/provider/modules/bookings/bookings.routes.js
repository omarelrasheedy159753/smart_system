// /api/provider/bookings — bookings made with this provider
import { authenticateProvider } from '../../middleware/provider.middleware.js';
import { bookingsRoutes } from '../../../shared/modules/bookings/bookings.routes.js';

export default bookingsRoutes('provider', authenticateProvider);
