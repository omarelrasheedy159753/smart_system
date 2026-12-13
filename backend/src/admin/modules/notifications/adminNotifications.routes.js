import { Router } from 'express';
import { authenticateAdmin } from '../../middleware/admin.middleware.js';
import { AppError } from '../../../shared/middleware/error.middleware.js';
import * as repo from './adminNotifications.repository.js';

const router = Router();
router.use(authenticateAdmin);
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
const handle = (fn) => async (req, res, next) => {
  try { res.json({ success: true, ...(await fn(req)) }); } catch (err) { next(err); }
};

router.get('/unread', handle(async (req) => ({ unread: await repo.unreadCount(req.admin.id) })));
router.get('/', handle(async (req) => {
  const status = req.query.status || 'all';
  const page = req.query.page === undefined ? 1 : Number(req.query.page);
  if (!['all', 'unread'].includes(status)) throw new AppError('Choose all or unread notifications.', 400);
  if (!Number.isInteger(page) || page < 1 || page > 100000) throw new AppError('Choose a valid page.', 400);
  return repo.listNotifications(req.admin.id, status === 'unread', page);
}));
router.patch('/read-all', handle(async (req) => {
  await repo.markAllRead(req.admin.id);
  return { unread: await repo.unreadCount(req.admin.id) };
}));
router.patch('/:id/read', handle(async (req) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) throw new AppError('Notification not found.', 404);
  const notification = await repo.markRead(req.admin.id, id);
  if (!notification) throw new AppError('Notification not found.', 404);
  return { notification, unread: await repo.unreadCount(req.admin.id) };
}));

export default router;
