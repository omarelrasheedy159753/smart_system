// Direct messages between the city administration and each service provider (one thread per provider).
// Shared by both sides:
//   admin/modules/provider-messages/providerMessages.routes.js   /api/admin/provider-messages
//   provider/modules/admin-messages/adminMessages.routes.js      /api/provider/admin-messages
import pool from '../../config/db.js';

export const MESSAGE_COLUMNS = 'message_id, provider_id, sender_role, message_text, sent_at, delivered_at, read_at';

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
