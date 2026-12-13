// admin/providers/providers.routes.js — /api/admin/data/providers
import { Router } from 'express';
import { authenticateAdmin } from '../middleware/admin.middleware.js';
import * as controller from './providers.controller.js';
import { validateCreateProvider } from './providers.validation.js';

const router = Router();
router.use(authenticateAdmin);

router.get('/', controller.list);
router.get('/:id', controller.get);
router.post('/', validateCreateProvider, controller.create);

export default router;
