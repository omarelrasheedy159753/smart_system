// admin/notifications/adminNotifications.service.js
import { AppError } from '../../shared/middleware/error.middleware.js';
import * as repo from './adminNotifications.repository.js';

export async function unread(adminId) {
  return { unread: await repo.unreadCount(adminId) };
}

export async function list(adminId, query) {
  const status = query.status || 'all';
  const page = query.page === undefined ? 1 : Number(query.page);
  if (!['all', 'unread'].includes(status)) throw new AppError('Choose all or unread notifications.', 400);
  if (!Number.isInteger(page) || page < 1 || page > 100000) throw new AppError('Choose a valid page.', 400);
  return repo.listNotifications(adminId, status === 'unread', page);
}

export async function markAllRead(adminId) {
  await repo.markAllRead(adminId);
  return { unread: await repo.unreadCount(adminId) };
}

export async function markRead(adminId, idValue) {
  const id = Number(idValue);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) throw new AppError('Notification not found.', 404);
  const notification = await repo.markRead(adminId, id);
  if (!notification) throw new AppError('Notification not found.', 404);
  return { notification, unread: await repo.unreadCount(adminId) };
}
