// admin/dashboard/adminDashboard.routes.js — /api/admin/dashboard
import { Router } from 'express';
import { authenticateAdmin } from '../middleware/admin.middleware.js';
import * as controller from './adminDashboard.controller.js';

const router = Router();
router.use(authenticateAdmin);

router.get('/', controller.show);

export default router;
