// admin/issues/issues.routes.js — /api/admin/data/issues
import { Router } from 'express';
import { authenticateAdmin } from '../middleware/admin.middleware.js';
import * as controller from './issues.controller.js';

const router = Router();
router.use(authenticateAdmin);

router.get('/', controller.list);

export default router;
