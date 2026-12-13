import pool from '../../../shared/config/db.js';

export async function listNotifications(adminId, unreadOnly, page, limit = 25) {
  const { rows } = await pool.query(`
    WITH inbox AS (
      SELECT n.*, r.read_at FROM admin_notifications n
      LEFT JOIN admin_notification_reads r
        ON r.notification_id = n.notification_id AND r.admin_id = $1
    ), filtered AS (
      SELECT * FROM inbox WHERE NOT $2::boolean OR read_at IS NULL
    ), page AS (
      SELECT * FROM filtered ORDER BY created_at DESC, notification_id DESC LIMIT $3 OFFSET $4
    )
    SELECT COALESCE((SELECT json_agg(row_to_json(page) ORDER BY created_at DESC, notification_id DESC) FROM page), '[]'::json) AS notifications,
      (SELECT count(*)::int FROM filtered) AS total,
      (SELECT count(*)::int FROM inbox WHERE read_at IS NULL) AS unread
  `, [adminId, unreadOnly, limit, (page - 1) * limit]);
  return { ...rows[0], page, limit };
}

export async function unreadCount(adminId) {
  const { rows } = await pool.query(`SELECT count(*)::int AS unread FROM admin_notifications n
    WHERE NOT EXISTS (SELECT 1 FROM admin_notification_reads r
      WHERE r.notification_id = n.notification_id AND r.admin_id = $1)`, [adminId]);
  return rows[0].unread;
}

export async function markRead(adminId, notificationId) {
  const { rows } = await pool.query(`
    INSERT INTO admin_notification_reads (admin_id, notification_id)
    SELECT $1, notification_id FROM admin_notifications WHERE notification_id = $2
    ON CONFLICT (admin_id, notification_id) DO UPDATE SET read_at = admin_notification_reads.read_at
    RETURNING notification_id, read_at`, [adminId, notificationId]);
  return rows[0] || null;
}

export async function markAllRead(adminId) {
  await pool.query(`INSERT INTO admin_notification_reads (admin_id, notification_id)
    SELECT $1, notification_id FROM admin_notifications
    ON CONFLICT (admin_id, notification_id) DO NOTHING`, [adminId]);
}
