// provider/admin-messages/providerAdminMessages.routes.js — /api/provider/admin-messages
// Provider side: its own thread with the city administration.
import { Router } from 'express';
import { authenticateProvider } from '../middleware/provider.middleware.js';
import * as controller from './providerAdminMessages.controller.js';

const router = Router();
router.use(authenticateProvider);

router.get('/unread', controller.unread);
router.get('/', controller.thread);
router.post('/', controller.send);

export default router;
