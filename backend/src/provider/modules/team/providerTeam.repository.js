// modules/provider-team/providerTeam.repository.js — complaints and team communication
import pool from '../../../shared/config/db.js';

// ---------- complaints ----------
const COMPLAINT_COLUMNS = `
  c.complaint_id, c.employee_id, e.full_name AS employee_name, e.job_title AS employee_role, e.team AS employee_team,
  c.title, c.category, c.description, c.status, c.handled_by, c.response_due, c.reply, c.resolution_category,
  c.replied_at, c.resolved_at, c.created_at, c.updated_at
`;
const COMPLAINT_FROM = 'employee_complaints c JOIN employees e ON e.employee_id = c.employee_id';

export async function findComplaints(providerId) {
  const { rows } = await pool.query(`
    SELECT ${COMPLAINT_COLUMNS} FROM ${COMPLAINT_FROM}
    WHERE c.provider_id = $1 ORDER BY c.created_at DESC, c.complaint_id DESC
  `, [providerId]);
  return rows;
}

export async function findComplaint(providerId, id) {
  const { rows } = await pool.query(`SELECT ${COMPLAINT_COLUMNS} FROM ${COMPLAINT_FROM} WHERE c.provider_id = $1 AND c.complaint_id = $2`, [providerId, id]);
  return rows[0] || null;
}

export async function employeeBelongs(providerId, employeeId) {
  const { rows } = await pool.query(
    'SELECT 1 FROM employees WHERE provider_id = $1 AND employee_id = $2 AND removed_at IS NULL',
    [providerId, employeeId]
  );
  return rows.length > 0;
}

export async function createComplaint(providerId, c) {
  const { rows } = await pool.query(`
    INSERT INTO employee_complaints (provider_id, employee_id, title, category, description, handled_by, response_due)
    VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING complaint_id
  `, [providerId, c.employee_id, c.title, c.category, c.description, c.handled_by, c.response_due]);
  return rows[0].complaint_id;
}

export async function respondToComplaint(providerId, id, r) {
  const { rowCount } = await pool.query(`
    UPDATE employee_complaints SET
      status = $3::varchar, reply = $4::text, resolution_category = $5, handled_by = COALESCE($6, handled_by),
      replied_at = CASE WHEN $4::text IS DISTINCT FROM reply AND $4::text IS NOT NULL THEN NOW() ELSE replied_at END,
      resolved_at = CASE WHEN $3::varchar = 'resolved' THEN COALESCE(resolved_at, NOW()) ELSE NULL END,
      updated_at = NOW()
    WHERE provider_id = $1 AND complaint_id = $2
  `, [providerId, id, r.status, r.reply, r.resolution_category, r.handled_by]);
  return rowCount > 0;
}

// ---------- channels and messages ----------

export async function findChannel(providerId, channelId) {
  const { rows } = await pool.query('SELECT channel_id, name, description FROM team_channels WHERE provider_id = $1 AND channel_id = $2', [providerId, channelId]);
  return rows[0] || null;
}

export async function createChannel(providerId, name, description) {
  const { rows } = await pool.query(
    'INSERT INTO team_channels (provider_id, name, description) VALUES ($1, $2, $3) RETURNING channel_id',
    [providerId, name, description]
  );
  return rows[0].channel_id;
}

export async function deleteChannel(providerId, channelId) {
  const { rowCount } = await pool.query('DELETE FROM team_channels WHERE provider_id = $1 AND channel_id = $2', [providerId, channelId]);
  return rowCount > 0;
}

export async function findMessages(channelId, limit = 200) {
  const { rows } = await pool.query(`
    SELECT * FROM (
      SELECT m.message_id, m.sender_role, m.employee_id, e.full_name AS employee_name, m.body, m.created_at
      FROM team_messages m LEFT JOIN employees e ON e.employee_id = m.employee_id
      WHERE m.channel_id = $1
      ORDER BY m.created_at DESC, m.message_id DESC
      LIMIT $2
    ) x ORDER BY created_at, message_id
  `, [channelId, limit]);
  return rows;
}

export async function createMessage(channelId, body) {
  const { rows } = await pool.query(`
    INSERT INTO team_messages (channel_id, sender_role, body) VALUES ($1, 'provider', $2)
    RETURNING message_id, sender_role, employee_id, NULL::text AS employee_name, body, created_at
  `, [channelId, body]);
  return rows[0];
}

export async function providerName(providerId) {
  const { rows } = await pool.query('SELECT organization_name FROM providers WHERE provider_id = $1', [providerId]);
  return rows[0]?.organization_name ?? 'Provider';
}

// ---------- announcements ----------
export async function findAnnouncements(providerId) {
  const { rows } = await pool.query(`
    SELECT announcement_id, title, body, pinned, created_at FROM team_announcements
    WHERE provider_id = $1 ORDER BY pinned DESC, created_at DESC LIMIT 50
  `, [providerId]);
  return rows;
}

export async function createAnnouncement(providerId, a) {
  const { rows } = await pool.query(`
    INSERT INTO team_announcements (provider_id, title, body, pinned) VALUES ($1, $2, $3, $4)
    RETURNING announcement_id, title, body, pinned, created_at
  `, [providerId, a.title, a.body, a.pinned]);
  return rows[0];
}

export async function setAnnouncementPinned(providerId, id, pinned) {
  const { rows } = await pool.query(`
    UPDATE team_announcements SET pinned = $3 WHERE provider_id = $1 AND announcement_id = $2
    RETURNING announcement_id, title, body, pinned, created_at
  `, [providerId, id, pinned]);
  return rows[0] || null;
}

export async function deleteAnnouncement(providerId, id) {
  const { rowCount } = await pool.query('DELETE FROM team_announcements WHERE provider_id = $1 AND announcement_id = $2', [providerId, id]);
  return rowCount > 0;
}
