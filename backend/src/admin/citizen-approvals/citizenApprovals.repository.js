// admin/citizen-approvals/citizenApprovals.repository.js — SQL for citizen sign-up reviews
import pool from '../../config/db.js';

const SELECT = `
  SELECT c.citizen_id, c.full_name, c.email, c.phone, c.unit_number,
         c.account_status, c.created_at, c.reviewed_at, c.rejection_reason, c.decision_email_sent_at,
         a.full_name AS reviewed_by_name,
         doc.document_id, doc.original_filename AS document_name, doc.mime_type AS document_mime,
         doc.file_size_bytes AS document_size,
         EXISTS (SELECT 1 FROM citizens o WHERE o.citizen_id <> c.citizen_id
                   AND o.unit_number IS NOT NULL AND lower(o.unit_number) = lower(c.unit_number)
                   AND o.account_status = 'approved') AS unit_has_residents
  FROM citizens c
  LEFT JOIN admins a ON a.admin_id = c.reviewed_by
  LEFT JOIN LATERAL (
    SELECT document_id, original_filename, mime_type, file_size_bytes FROM citizen_documents
    WHERE citizen_id = c.citizen_id AND document_type = 'national_id' ORDER BY document_id DESC LIMIT 1
  ) doc ON TRUE`;

export async function findApplication(id) {
  const { rows } = await pool.query(`${SELECT} WHERE c.citizen_id = $1`, [id]);
  return rows[0] || null;
}

export async function listApplications(status) {
  const order = status === 'pending' ? 'c.created_at ASC' : 'c.reviewed_at DESC NULLS LAST';
  const { rows } = await pool.query(`${SELECT} WHERE c.account_status = $1 ORDER BY ${order}, c.citizen_id LIMIT 500`, [status]);
  return rows;
}

export async function getCounts() {
  const { rows } = await pool.query(`SELECT
        count(*) FILTER (WHERE account_status = 'pending')::int AS pending,
        count(*) FILTER (WHERE account_status = 'approved' AND reviewed_at >= date_trunc('month', NOW()))::int AS approved_this_month,
        count(*) FILTER (WHERE account_status = 'rejected')::int AS rejected
      FROM citizens`);
  return rows[0];
}

export async function findIdDocument(citizenId) {
  const { rows } = await pool.query(`SELECT storage_path, mime_type FROM citizen_documents
      WHERE citizen_id = $1 AND document_type = 'national_id' ORDER BY document_id DESC LIMIT 1`, [citizenId]);
  return rows[0] || null;
}

// Only a pending application can be decided; returns null when it was not pending
export async function recordDecision(id, status, adminId, reason) {
  const { rows } = await pool.query(`UPDATE citizens
      SET account_status = $2, reviewed_at = NOW(), reviewed_by = $3, rejection_reason = $4, decision_email_sent_at = NULL
    WHERE citizen_id = $1 AND account_status = 'pending'
    RETURNING citizen_id, full_name, email`, [id, status, adminId, reason]);
  return rows[0] || null;
}

export async function markEmailSent(citizenId) {
  await pool.query('UPDATE citizens SET decision_email_sent_at = NOW() WHERE citizen_id = $1', [citizenId]);
}
