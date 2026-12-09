// modules/complaints/complaints.repository.js — citizen complaints to providers or the city administration
import pool from '../../config/db.js';

// $1 is always the viewer role ('citizen' | 'provider' | 'admin'): unread = messages the other side sent
const SELECT = `
  SELECT k.complaint_id, k.citizen_id, k.provider_id, k.admin_id, k.conversation_id,
         COALESCE(k.complaint_type, 'Other') AS category, COALESCE(k.subject, LEFT(k.description, 80)) AS subject,
         k.description, k.resolution_status AS status, k.created_at, k.updated_at, k.resolved_at,
         CASE WHEN k.provider_id IS NOT NULL THEN 'provider' ELSE 'admin' END AS recipient_role,
         COALESCE(p.organization_name, 'City administration') AS recipient_name,
         p.email AS recipient_email,
         ci.full_name AS citizen_name, ci.email AS citizen_email, ci.unit_number AS citizen_unit,
         last.message_text AS last_message, last.sender_role AS last_sender,
         last.delivered_at AS last_delivered_at, last.read_at AS last_read_at,
         COALESCE(last.sent_at, k.created_at) AS last_activity,
         (SELECT count(*)::int FROM messages m
           WHERE m.conversation_id = k.conversation_id AND m.sender_role <> $1 AND m.read_at IS NULL) AS unread_count
  FROM complaints k
  JOIN citizens ci ON ci.citizen_id = k.citizen_id
  LEFT JOIN providers p ON p.provider_id = k.provider_id
  LEFT JOIN LATERAL (
    SELECT m.message_text, m.sender_role, m.sent_at, m.delivered_at, m.read_at FROM messages m
    WHERE m.conversation_id = k.conversation_id ORDER BY m.sent_at DESC, m.message_id DESC LIMIT 1
  ) last ON TRUE`;

// Which complaints each side may see
const SCOPE = {
  citizen: 'k.citizen_id = $2',
  provider: 'k.provider_id = $2',
  admin: 'k.admin_id IS NOT NULL AND $2::int > 0',
};

export async function findRecipients() {
  const [providers, admin] = await Promise.all([
    pool.query('SELECT provider_id, organization_name, email FROM providers ORDER BY organization_name'),
    pool.query('SELECT admin_id FROM admins ORDER BY admin_id LIMIT 1'),
  ]);
  return { providers: providers.rows, adminId: admin.rows[0]?.admin_id ?? null };
}

export async function providerExists(providerId) {
  const { rows } = await pool.query('SELECT 1 FROM providers WHERE provider_id = $1', [providerId]);
  return rows.length > 0;
}

export async function findCitizensForAdmin() {
  const { rows } = await pool.query(`
    SELECT citizen_id, full_name, email, unit_number, account_status
    FROM citizens ORDER BY lower(full_name), citizen_id`);
  return rows;
}

export async function citizenExists(citizenId) {
  const { rowCount } = await pool.query('SELECT 1 FROM citizens WHERE citizen_id = $1', [citizenId]);
  return rowCount > 0;
}

export async function findFor(role, ownerId) {
  const { rows } = await pool.query(`${SELECT} WHERE ${SCOPE[role]} ORDER BY last_activity DESC`, [role, ownerId]);
  return rows;
}

export async function findOne(complaintId, viewerRole) {
  const { rows } = await pool.query(`${SELECT} WHERE k.complaint_id = $2`, [viewerRole, complaintId]);
  return rows[0] || null;
}

export async function findMessages(conversationId) {
  const { rows } = await pool.query(`
    SELECT message_id, sender_role, message_text, sent_at, delivered_at, read_at
    FROM messages WHERE conversation_id = $1 ORDER BY sent_at, message_id`, [conversationId]);
  return rows;
}

// The viewer's app received its inbox: everything the other side sent is now "delivered" (✓✓ grey)
export async function markDelivered(role, ownerId) {
  await pool.query(`
    UPDATE messages m SET delivered_at = NOW()
    FROM complaints k
    WHERE m.conversation_id = k.conversation_id AND ${SCOPE[role]}
      AND m.sender_role <> $1 AND m.delivered_at IS NULL`, [role, ownerId]);
}

// The viewer opened the conversation: the other side's messages are "seen" (✓✓ blue)
export async function markRead(conversationId, viewerRole) {
  await pool.query(`UPDATE messages SET read_at = NOW(), delivered_at = COALESCE(delivered_at, NOW())
    WHERE conversation_id = $1 AND sender_role <> $2 AND read_at IS NULL`, [conversationId, viewerRole]);
}

// Keep the conversation, support record and first message together, including
// conversations started by the administration on the citizen's behalf.
export async function create(citizenId, c, senderRole = 'citizen') {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const conv = await client.query(
      'INSERT INTO conversations (citizen_id, provider_id, admin_id) VALUES ($1, $2, $3) RETURNING conversation_id',
      [citizenId, c.provider_id, c.admin_id]
    );
    const conversationId = conv.rows[0].conversation_id;
    const { rows } = await client.query(`
      INSERT INTO complaints (citizen_id, provider_id, admin_id, conversation_id, complaint_type, subject, description, resolution_status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING complaint_id`,
      [citizenId, c.provider_id, c.admin_id, conversationId, c.category, c.subject, c.description,
        senderRole === 'admin' ? 'in_review' : 'open']);
    await client.query(
      'INSERT INTO messages (conversation_id, sender_role, message_text, sent_at) VALUES ($1, $2, $3, NOW())',
      [conversationId, senderRole, c.description]
    );
    await client.query('COMMIT');
    return rows[0].complaint_id;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

// Add a message and move the status in one transaction
export async function addMessage(complaint, senderRole, text, nextStatus) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(`
      INSERT INTO messages (conversation_id, sender_role, message_text, sent_at) VALUES ($1, $2, $3, NOW())
      RETURNING message_id, sender_role, message_text, sent_at, delivered_at, read_at`,
      [complaint.conversation_id, senderRole, text]);
    await client.query(`
      UPDATE complaints SET resolution_status = $2::varchar, updated_at = NOW(),
        resolved_at = CASE WHEN $2::varchar = 'resolved' THEN COALESCE(resolved_at, NOW()) ELSE NULL END
      WHERE complaint_id = $1`, [complaint.complaint_id, nextStatus]);
    await client.query('COMMIT');
    return rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function setStatus(complaintId, status) {
  await pool.query(`
    UPDATE complaints SET resolution_status = $2::varchar, updated_at = NOW(),
      resolved_at = CASE WHEN $2::varchar = 'resolved' THEN COALESCE(resolved_at, NOW()) ELSE NULL END
    WHERE complaint_id = $1`, [complaintId, status]);
}
