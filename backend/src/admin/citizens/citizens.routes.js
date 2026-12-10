// admin/citizens/citizens.routes.js — /api/admin/data/citizens
import { Router } from 'express';
import { authenticateAdmin } from '../middleware/admin.middleware.js';
import * as controller from './citizens.controller.js';

const router = Router();
router.use(authenticateAdmin);

router.get('/', controller.list);
router.get('/:id', controller.get);

export default router;
