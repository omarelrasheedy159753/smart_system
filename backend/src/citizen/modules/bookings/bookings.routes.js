// /api/bookings — a citizen's own bookings
import { authenticate } from '../../middleware/auth.middleware.js';
import { bookingsRoutes } from '../../../shared/modules/bookings/bookings.routes.js';

export default bookingsRoutes('citizen', authenticate);
