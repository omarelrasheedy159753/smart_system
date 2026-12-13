// modules/citizen-approvals/citizenApprovals.routes.js — /api/admin/citizen-approvals
// The city administration reviews new citizen sign-ups (national ID, unit, contact details)
// and approves or rejects them. The citizen is e-mailed the decision.
import { Router } from 'express';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import pool from '../../../shared/config/db.js';
import { AppError } from '../../../shared/middleware/error.middleware.js';
import { authenticateAdmin } from '../../middleware/admin.middleware.js';
import { uploadRoot } from '../../../shared/modules/issue-images/issueImages.js';
import { birthDateFromNationalId, ageOn } from '../../../shared/utils/nationalId.js';
import { sendApprovalEmail, sendRejectionEmail } from '../../utils/mailer.js';

const STATUSES = ['pending', 'approved', 'rejected'];

const handle = (fn) => async (req, res, next) => {
  try { res.json({ success: true, ...(await fn(req)) }); } catch (err) { next(err); }
};

function citizenId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0 || id > 2147483647) throw new AppError('Application not found.', 404);
  return id;
}

const SELECT = `
  SELECT c.citizen_id, c.full_name, c.email, c.phone, c.unit_number, c.national_id_number,
         c.account_status, c.created_at, c.reviewed_at, c.rejection_reason, c.decision_email_sent_at,
         a.full_name AS reviewed_by_name,
         doc.document_id, doc.original_filename AS document_name, doc.mime_type AS document_mime,
         doc.file_size_bytes AS document_size,
         EXISTS (SELECT 1 FROM citizens o WHERE o.citizen_id <> c.citizen_id
                   AND o.national_id_number = c.national_id_number AND o.account_status <> 'rejected') AS duplicate_national_id,
         EXISTS (SELECT 1 FROM citizens o WHERE o.citizen_id <> c.citizen_id
                   AND o.unit_number IS NOT NULL AND lower(o.unit_number) = lower(c.unit_number)
                   AND o.account_status = 'approved') AS unit_has_residents
  FROM citizens c
  LEFT JOIN admins a ON a.admin_id = c.reviewed_by
  LEFT JOIN LATERAL (
    SELECT document_id, original_filename, mime_type, file_size_bytes FROM citizen_documents
    WHERE citizen_id = c.citizen_id AND document_type = 'national_id' ORDER BY document_id DESC LIMIT 1
  ) doc ON TRUE`;

// Automatic checks shown to the reviewer; the admin still makes the decision
function withChecks(row) {
  const birthDate = birthDateFromNationalId(row.national_id_number || '');
  const age = birthDate ? ageOn(birthDate) : null;
  const checks = [
    { key: 'id_format', ok: !!birthDate,
      label: birthDate ? 'National ID number is a valid 14-digit number with a real birth date.' : 'National ID number is not a valid 14-digit number / birth date.' },
    { key: 'id_age', ok: age !== null && age >= 16,
      label: age === null ? 'Age could not be read from the national ID.' : `Applicant is ${age} years old${age >= 16 ? '' : ' (under 16)'}.` },
    { key: 'id_unique', ok: !row.duplicate_national_id,
      label: row.duplicate_national_id ? 'Another account already uses this national ID number.' : 'No other account uses this national ID number.' },
    { key: 'id_document', ok: !!row.document_id,
      label: row.document_id ? 'National ID scan uploaded — open it and compare the name and number.' : 'No national ID scan was uploaded.' },
    { key: 'unit', ok: !!row.unit_number,
      label: row.unit_number
        ? `Unit ${row.unit_number} provided${row.unit_has_residents ? ' (other approved residents already live in this unit)' : ''}.`
        : 'No unit number provided.' },
  ];
  const { duplicate_national_id, unit_has_residents, ...rest } = row;
  return { ...rest, birth_date: birthDate, age, checks, checks_passed: checks.every((c) => c.ok) };
}

async function findOne(id) {
  const { rows } = await pool.query(`${SELECT} WHERE c.citizen_id = $1`, [id]);
  return rows[0] ? withChecks(rows[0]) : null;
}

const router = Router();
router.use(authenticateAdmin);

// ?status=pending (default) | approved | rejected
router.get('/', handle(async (req) => {
  const status = req.query.status === undefined ? 'pending' : req.query.status;
  if (!STATUSES.includes(status)) throw new AppError('Choose a valid status.', 400);
  const order = status === 'pending' ? 'c.created_at ASC' : 'c.reviewed_at DESC NULLS LAST';
  const [{ rows }, counts] = await Promise.all([
    pool.query(`${SELECT} WHERE c.account_status = $1 ORDER BY ${order}, c.citizen_id LIMIT 500`, [status]),
    pool.query(`SELECT
        count(*) FILTER (WHERE account_status = 'pending')::int AS pending,
        count(*) FILTER (WHERE account_status = 'approved' AND reviewed_at >= date_trunc('month', NOW()))::int AS approved_this_month,
        count(*) FILTER (WHERE account_status = 'rejected')::int AS rejected
      FROM citizens`),
  ]);
  return { applications: rows.map(withChecks), counts: counts.rows[0] };
}));

router.get('/:id', handle(async (req) => {
  const application = await findOne(citizenId(req.params.id));
  if (!application) throw new AppError('Application not found.', 404);
  return { application };
}));

// Streams the uploaded national ID (image or PDF) — admins only
router.get('/:id/document', async (req, res, next) => {
  try {
    const { rows } = await pool.query(`SELECT storage_path, mime_type FROM citizen_documents
      WHERE citizen_id = $1 AND document_type = 'national_id' ORDER BY document_id DESC LIMIT 1`, [citizenId(req.params.id)]);
    const doc = rows[0];
    const root = uploadRoot();
    const full = doc && path.resolve(root, doc.storage_path);
    if (!full || !full.startsWith(root + path.sep)) throw new AppError('Document not found.', 404);
    let info;
    try { info = await stat(full); } catch { throw new AppError('Document not found.', 404); }
    res.set({
      'Content-Type': doc.mime_type,
      'Content-Length': info.size,
      'Content-Disposition': `inline; filename="national-id-${req.params.id}${path.extname(full)}"`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    await new Promise((resolve, reject) => { createReadStream(full).on('error', reject).on('end', resolve).pipe(res); });
  } catch (err) {
    next(err);
  }
});

// Decide, then e-mail. A failed e-mail does not undo the decision; the reviewer is told and can resend.
async function decide(req, status, reason = null) {
  const id = citizenId(req.params.id);
  const { rows } = await pool.query(`UPDATE citizens
      SET account_status = $2, reviewed_at = NOW(), reviewed_by = $3, rejection_reason = $4, decision_email_sent_at = NULL
    WHERE citizen_id = $1 AND account_status = 'pending'
    RETURNING citizen_id, full_name, email`, [id, status, req.admin.id, reason]);
  if (!rows[0]) {
    const existing = await findOne(id);
    if (!existing) throw new AppError('Application not found.', 404);
    throw new AppError(`This application was already ${existing.account_status}.`, 409);
  }
  const email = await sendDecisionEmail(rows[0], status, reason);
  return { application: await findOne(id), email };
}

async function sendDecisionEmail(citizen, status, reason) {
  try {
    const result = status === 'approved' ? await sendApprovalEmail(citizen) : await sendRejectionEmail(citizen, reason);
    await pool.query('UPDATE citizens SET decision_email_sent_at = NOW() WHERE citizen_id = $1', [citizen.citizen_id]);
    return { sent: true, to: citizen.email, via: result.delivered };
  } catch (err) {
    console.error('[mail] decision e-mail failed:', err.message);
    return { sent: false, to: citizen.email, error: 'The e-mail could not be sent. Use "Resend e-mail" to try again.' };
  }
}

router.post('/:id/approve', handle((req) => decide(req, 'approved')));

router.post('/:id/reject', handle((req) => {
  const reason = typeof req.body?.reason === 'string' ? req.body.reason.trim() : '';
  if (reason.length < 3 || reason.length > 500) throw new AppError('Write a reason for the rejection (3 to 500 characters).', 400);
  return decide(req, 'rejected', reason);
}));

router.post('/:id/resend-email', handle(async (req) => {
  const application = await findOne(citizenId(req.params.id));
  if (!application) throw new AppError('Application not found.', 404);
  if (application.account_status === 'pending') throw new AppError('Approve or reject the application first.', 409);
  const email = await sendDecisionEmail(application, application.account_status, application.rejection_reason);
  return { application: await findOne(application.citizen_id), email };
}));

export default router;
