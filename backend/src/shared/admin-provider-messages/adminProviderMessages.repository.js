// shared/admin-provider-messages/adminProviderMessages.repository.js
// SQL for the direct messages between the city administration and each provider (one thread per provider).
import pool from '../../config/db.js';

const MESSAGE_COLUMNS = 'message_id, provider_id, sender_role, message_text, sent_at, delivered_at, read_at';

export async function findProvider(id) {
  const { rows } = await pool.query('SELECT provider_id, organization_name, email FROM providers WHERE provider_id = $1', [id]);
  return rows[0] || null;
}

export async function listMessages(id) {
  const { rows } = await pool.query(`SELECT ${MESSAGE_COLUMNS} FROM admin_provider_messages
    WHERE provider_id = $1 ORDER BY message_id`, [id]);
  return rows;
}

// The viewer opened the thread: the other side's messages are seen
export async function markRead(id, viewerRole) {
  await pool.query(`UPDATE admin_provider_messages SET read_at = NOW(), delivered_at = COALESCE(delivered_at, NOW())
    WHERE provider_id = $1 AND sender_role <> $2 AND read_at IS NULL`, [id, viewerRole]);
}

// The viewer's portal is open: everything the other side sent is delivered
export async function markDelivered(viewerRole, id = null) {
  await pool.query(`UPDATE admin_provider_messages SET delivered_at = NOW()
    WHERE sender_role <> $1 AND delivered_at IS NULL AND ($2::int IS NULL OR provider_id = $2)`, [viewerRole, id]);
}

export async function addMessage(id, senderRole, adminId, text) {
  const { rows } = await pool.query(`INSERT INTO admin_provider_messages (provider_id, admin_id, sender_role, message_text)
    VALUES ($1, $2, $3, $4) RETURNING ${MESSAGE_COLUMNS}`, [id, adminId, senderRole, text]);
  return rows[0];
}

// Every provider with its latest message and unread count (admin inbox)
export async function listThreads() {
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
  return rows;
}

export async function countUnreadForProvider(id) {
  const { rows } = await pool.query(`SELECT count(*)::int AS unread FROM admin_provider_messages
    WHERE provider_id = $1 AND sender_role = 'admin' AND read_at IS NULL`, [id]);
  return rows[0].unread;
}
