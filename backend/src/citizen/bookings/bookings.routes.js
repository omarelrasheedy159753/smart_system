// citizen/bookings/bookings.routes.js — /api/bookings
import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { bookingsController } from '../../shared/bookings/bookings.controller.js';

const controller = bookingsController('citizen');
const router = Router();
router.use(authenticate);

router.get('/', controller.list);
router.get('/:id', controller.get);
router.patch('/:id/status', controller.updateStatus);
router.post('/', controller.request);

export default router;
