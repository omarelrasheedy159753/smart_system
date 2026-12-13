// /api/admin/provider-messages — admin side: every provider, start or continue a thread
import { Router } from 'express';
import pool from '../../../shared/config/db.js';
import { AppError } from '../../../shared/middleware/error.middleware.js';
import { authenticateAdmin } from '../../middleware/admin.middleware.js';
import { findProvider, listMessages, markRead, markDelivered, addMessage } from '../../../shared/modules/admin-provider-messages/adminProviderMessages.repository.js';
import { providerId, messageText } from '../../../shared/modules/admin-provider-messages/adminProviderMessages.service.js';

const handle = (fn, status = 200) => async (req, res, next) => {
  try { res.status(status).json({ success: true, ...(await fn(req)) }); } catch (err) { next(err); }
};

export const adminProviderMessagesRoutes = Router();
adminProviderMessagesRoutes.use(authenticateAdmin);

// Every provider, with its latest message — providers without a thread yet can be contacted too
adminProviderMessagesRoutes.get('/', handle(async () => {
  await markDelivered('admin');
  const { rows } = await pool.query(`
    SELECT p.provider_id, p.organization_name, p.email,
           last.message_text AS last_message, last.sender_role AS last_sender, last.sent_at AS last_activity,
           last.delivered_at AS last_delivered_at, last.read_at AS last_read_at,
           (SELECT count(*)::int FROM admin_provider_messages m
             WHERE m.provider_id = p.provider_id AND m.sender_role = 'provider' AND m.read_at IS NULL) AS unread_count
    FROM providers p
    LEFT JOIN LATERAL (
      SELECT message_text, sender_role, sent_at, delivered_at, read_at FROM admin_provider_messages
      WHERE provider_id = p.provider_id ORDER BY message_id DESC LIMIT 1
    ) last ON TRUE
    ORDER BY last.sent_at DESC NULLS LAST, p.organization_name`);
  return { providers: rows, unread: rows.reduce((sum, p) => sum + p.unread_count, 0) };
}));

adminProviderMessagesRoutes.get('/:providerId', handle(async (req) => {
  const provider = await findProvider(providerId(req.params.providerId));
  if (!provider) throw new AppError('Provider not found.', 404);
  await markRead(provider.provider_id, 'admin');
  return { provider, messages: await listMessages(provider.provider_id) };
}));

adminProviderMessagesRoutes.post('/:providerId', handle(async (req) => {
  const provider = await findProvider(providerId(req.params.providerId));
  if (!provider) throw new AppError('Provider not found.', 404);
  const text = messageText(req.body);
  await markRead(provider.provider_id, 'admin');
  return { message: await addMessage(provider.provider_id, 'admin', req.admin.id, text) };
}, 201));

export default adminProviderMessagesRoutes;
