// /api/provider/admin-messages — provider side: its own thread with the city administration
import { Router } from 'express';
import pool from '../../../shared/config/db.js';
import { authenticateProvider } from '../../middleware/provider.middleware.js';
import { listMessages, markRead, addMessage } from '../../../shared/modules/admin-provider-messages/adminProviderMessages.repository.js';
import { messageText } from '../../../shared/modules/admin-provider-messages/adminProviderMessages.service.js';

const handle = (fn, status = 200) => async (req, res, next) => {
  try { res.status(status).json({ success: true, ...(await fn(req)) }); } catch (err) { next(err); }
};

export const providerAdminMessagesRoutes = Router();
providerAdminMessagesRoutes.use(authenticateProvider);

// Badge count without marking anything as read
providerAdminMessagesRoutes.get('/unread', handle(async (req) => {
  const { rows } = await pool.query(`SELECT count(*)::int AS unread FROM admin_provider_messages
    WHERE provider_id = $1 AND sender_role = 'admin' AND read_at IS NULL`, [req.provider.id]);
  return { unread: rows[0].unread };
}));

providerAdminMessagesRoutes.get('/', handle(async (req) => {
  await markRead(req.provider.id, 'provider');
  return { messages: await listMessages(req.provider.id) };
}));

providerAdminMessagesRoutes.post('/', handle(async (req) => {
  const text = messageText(req.body);
  await markRead(req.provider.id, 'provider');
  return { message: await addMessage(req.provider.id, 'provider', null, text) };
}, 201));

export default providerAdminMessagesRoutes;
