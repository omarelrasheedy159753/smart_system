// admin/bookings/bookings.routes.js — /api/admin/data/bookings
import { Router } from 'express';
import { authenticateAdmin } from '../middleware/admin.middleware.js';
import * as controller from './bookings.controller.js';

const router = Router();
router.use(authenticateAdmin);

router.get('/', controller.list);

export default router;
