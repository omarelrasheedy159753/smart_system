// admin/notifications/adminNotifications.routes.js — /api/admin/notifications
import { Router } from 'express';
import { authenticateAdmin } from '../middleware/admin.middleware.js';
import * as controller from './adminNotifications.controller.js';

const router = Router();
router.use(authenticateAdmin);
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

router.get('/unread', controller.unread);
router.get('/', controller.list);
router.patch('/read-all', controller.markAllRead);
router.patch('/:id/read', controller.markRead);

export default router;
