// modules/admin-provider-messages/adminProviderMessages.js
// Direct messages between the city administration and each service provider (one thread per provider).
//   /api/admin/provider-messages      admin side: every provider, start or continue a thread
//   /api/provider/admin-messages      provider side: its own thread with the city administration
import { Router } from 'express';
import pool from '../../config/db.js';
import { AppError } from '../../middleware/error.middleware.js';
import { authenticateAdmin } from '../../middleware/admin.middleware.js';
import { authenticateProvider } from '../../middleware/provider.middleware.js';

const MESSAGE_COLUMNS = 'message_id, provider_id, sender_role, message_text, sent_at, delivered_at, read_at';

const handle = (fn, status = 200) => async (req, res, next) => {
  try { res.status(status).json({ success: true, ...(await fn(req)) }); } catch (err) { next(err); }
};

function providerId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0 || id > 2147483647) throw new AppError('Provider not found.', 404);
  return id;
}

function messageText(body) {
  const text = typeof body?.message_text === 'string' ? body.message_text.trim() : '';
  if (!text || text.length > 4000) throw new AppError('Enter a message of 1 to 4,000 characters.', 400);
  return text;
}

// ---------- repository ----------

async function findProvider(id) {
  const { rows } = await pool.query('SELECT provider_id, organization_name, email FROM providers WHERE provider_id = $1', [id]);
  return rows[0] || null;
}

async function listMessages(id) {
  const { rows } = await pool.query(`SELECT ${MESSAGE_COLUMNS} FROM admin_provider_messages
    WHERE provider_id = $1 ORDER BY message_id`, [id]);
  return rows;
}

// The viewer opened the thread: the other side's messages are seen
async function markRead(id, viewerRole) {
  await pool.query(`UPDATE admin_provider_messages SET read_at = NOW(), delivered_at = COALESCE(delivered_at, NOW())
    WHERE provider_id = $1 AND sender_role <> $2 AND read_at IS NULL`, [id, viewerRole]);
}

// The viewer's portal is open: everything the other side sent is delivered
export async function markDelivered(viewerRole, id = null) {
  await pool.query(`UPDATE admin_provider_messages SET delivered_at = NOW()
    WHERE sender_role <> $1 AND delivered_at IS NULL AND ($2::int IS NULL OR provider_id = $2)`, [viewerRole, id]);
}

async function addMessage(id, senderRole, adminId, text) {
  const { rows } = await pool.query(`INSERT INTO admin_provider_messages (provider_id, admin_id, sender_role, message_text)
    VALUES ($1, $2, $3, $4) RETURNING ${MESSAGE_COLUMNS}`, [id, adminId, senderRole, text]);
  return rows[0];
}

// ---------- admin side ----------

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

// ---------- provider side ----------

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
