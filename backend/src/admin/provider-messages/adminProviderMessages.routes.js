// admin/provider-messages/adminProviderMessages.routes.js — /api/admin/provider-messages
// Admin side: every provider, start or continue a thread.
import { Router } from 'express';
import { authenticateAdmin } from '../middleware/admin.middleware.js';
import * as controller from './adminProviderMessages.controller.js';

const router = Router();
router.use(authenticateAdmin);

router.get('/', controller.list);
router.get('/:providerId', controller.open);
router.post('/:providerId', controller.send);

export default router;
