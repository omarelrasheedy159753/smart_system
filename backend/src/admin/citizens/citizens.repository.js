// admin/citizens/citizens.repository.js — SQL for the admin citizens directory
import pool from '../../config/db.js';

const CITIZEN_ACTIVITY = `GREATEST(
    (SELECT max(b.created_at) FROM service_bookings b WHERE b.citizen_id = c.citizen_id),
    (SELECT max(i.created_at) FROM issues i WHERE i.citizen_id = c.citizen_id),
    (SELECT max(m.sent_at) FROM messages m JOIN conversations cv ON cv.conversation_id = m.conversation_id
      WHERE cv.citizen_id = c.citizen_id AND m.sender_role = 'citizen'))`;

const CITIZEN_SELECT = `
  SELECT c.citizen_id, c.full_name, c.email, c.phone, c.unit_number, c.national_id_number,
         c.account_status, c.created_at, c.reviewed_at, c.rejection_reason,
         a.full_name AS reviewed_by_name,
         (SELECT count(*)::int FROM service_bookings b WHERE b.citizen_id = c.citizen_id) AS bookings,
         (SELECT count(*)::int FROM issues i WHERE i.citizen_id = c.citizen_id) AS issues,
         (SELECT count(*)::int FROM complaints k WHERE k.citizen_id = c.citizen_id) AS complaints,
         EXISTS (SELECT 1 FROM citizen_documents d WHERE d.citizen_id = c.citizen_id AND d.document_type = 'national_id') AS has_id_document,
         ${CITIZEN_ACTIVITY} AS last_activity,
         COALESCE(${CITIZEN_ACTIVITY} >= NOW() - interval '7 days', FALSE) AS active_this_week
  FROM citizens c LEFT JOIN admins a ON a.admin_id = c.reviewed_by`;

export async function listCitizens() {
  const { rows } = await pool.query(`${CITIZEN_SELECT} ORDER BY c.created_at DESC, c.citizen_id DESC LIMIT 5000`);
  return rows;
}

export async function findCitizen(id) {
  const { rows } = await pool.query(`${CITIZEN_SELECT} WHERE c.citizen_id = $1`, [id]);
  return rows[0] || null;
}

export async function listCitizenBookings(id) {
  const { rows } = await pool.query(`SELECT b.booking_id, b.status, b.rating, sl.start_time, s.service_name, p.organization_name AS provider_name
                FROM service_bookings b
                JOIN service_slots sl ON sl.slot_id = b.slot_id
                JOIN provider_services ps ON ps.provider_service_id = sl.provider_service_id
                JOIN services s ON s.service_id = ps.service_id
                JOIN providers p ON p.provider_id = ps.provider_id
                WHERE b.citizen_id = $1 ORDER BY sl.start_time DESC LIMIT 20`, [id]);
  return rows;
}

export async function listCitizenIssues(id) {
  const { rows } = await pool.query(`SELECT issue_id, title, issue_category AS category, status, location, created_at
                FROM issues WHERE citizen_id = $1 ORDER BY created_at DESC LIMIT 20`, [id]);
  return rows;
}

export async function listCitizenComplaints(id) {
  const { rows } = await pool.query(`SELECT k.complaint_id, COALESCE(k.subject, LEFT(k.description, 80)) AS subject, k.resolution_status AS status,
                       k.created_at, COALESCE(p.organization_name, 'City administration') AS recipient
                FROM complaints k LEFT JOIN providers p ON p.provider_id = k.provider_id
                WHERE k.citizen_id = $1 ORDER BY k.created_at DESC LIMIT 20`, [id]);
  return rows;
}
