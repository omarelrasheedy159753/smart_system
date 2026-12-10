// provider/bookings/bookings.routes.js — /api/provider/bookings
import { Router } from 'express';
import { authenticateProvider } from '../middleware/provider.middleware.js';
import { bookingsController } from '../../shared/bookings/bookings.controller.js';

const controller = bookingsController('provider');
const router = Router();
router.use(authenticateProvider);

router.get('/', controller.list);
router.get('/:id', controller.get);
router.patch('/:id/status', controller.updateStatus);

export default router;
