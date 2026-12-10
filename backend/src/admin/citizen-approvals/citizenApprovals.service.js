// admin/citizen-approvals/citizenApprovals.service.js
// The city administration reviews new citizen sign-ups (ID photo, unit, contact details)
// and approves or rejects them. The citizen is e-mailed the decision.
import path from 'node:path';
import { AppError } from '../../shared/middleware/error.middleware.js';
import { openStored } from '../../shared/utils/storage.js';
import { sendApprovalEmail, sendRejectionEmail } from '../../shared/utils/mailer.js';
import * as repo from './citizenApprovals.repository.js';

const STATUSES = ['pending', 'approved', 'rejected'];

// Automatic checks shown to the reviewer; the admin still makes the decision
function withChecks(row) {
  const checks = [
    { key: 'id_document', ok: !!row.document_id,
      label: row.document_id ? 'National ID scan uploaded — open it and compare the name.' : 'No national ID scan was uploaded.' },
    { key: 'unit', ok: !!row.unit_number,
      label: row.unit_number
        ? `Unit ${row.unit_number} provided${row.unit_has_residents ? ' (other approved residents already live in this unit)' : ''}.`
        : 'No unit number provided.' },
  ];
  const { unit_has_residents, ...rest } = row;
  return { ...rest, checks, checks_passed: checks.every((c) => c.ok) };
}

async function findOne(id) {
  const row = await repo.findApplication(id);
  return row ? withChecks(row) : null;
}

// ?status=pending (default) | approved | rejected
export async function listApplications(statusParam) {
  const status = statusParam === undefined ? 'pending' : statusParam;
  if (!STATUSES.includes(status)) throw new AppError('Choose a valid status.', 400);
  const [rows, counts] = await Promise.all([repo.listApplications(status), repo.getCounts()]);
  return { applications: rows.map(withChecks), counts };
}

export async function getApplication(id) {
  const application = await findOne(id);
  if (!application) throw new AppError('Application not found.', 404);
  return { application };
}

// The uploaded national ID (image or PDF) as a stream — admins only
export async function openIdDocument(id) {
  const doc = await repo.findIdDocument(id);
  const file = doc && await openStored(doc.storage_path);
  if (!file) throw new AppError('Document not found.', 404);
  return { file, mimeType: doc.mime_type, extension: path.extname(doc.storage_path) };
}

// Decide, then e-mail. A failed e-mail does not undo the decision; the reviewer is told and can resend.
async function decide(id, status, adminId, reason = null) {
  const decided = await repo.recordDecision(id, status, adminId, reason);
  if (!decided) {
    const existing = await findOne(id);
    if (!existing) throw new AppError('Application not found.', 404);
    throw new AppError(`This application was already ${existing.account_status}.`, 409);
  }
  const email = await sendDecisionEmail(decided, status, reason);
  return { application: await findOne(id), email };
}

async function sendDecisionEmail(citizen, status, reason) {
  try {
    const result = status === 'approved' ? await sendApprovalEmail(citizen) : await sendRejectionEmail(citizen, reason);
    await repo.markEmailSent(citizen.citizen_id);
    return { sent: true, to: citizen.email, via: result.delivered };
  } catch (err) {
    console.error('[mail] decision e-mail failed:', err.message);
    return { sent: false, to: citizen.email, error: 'The e-mail could not be sent. Use "Resend e-mail" to try again.' };
  }
}

export const approve = (id, adminId) => decide(id, 'approved', adminId);

export function reject(id, adminId, body) {
  const reason = typeof body?.reason === 'string' ? body.reason.trim() : '';
  if (reason.length < 3 || reason.length > 500) throw new AppError('Write a reason for the rejection (3 to 500 characters).', 400);
  return decide(id, 'rejected', adminId, reason);
}

export async function resendEmail(id) {
  const application = await findOne(id);
  if (!application) throw new AppError('Application not found.', 404);
  if (application.account_status === 'pending') throw new AppError('Approve or reject the application first.', 409);
  const email = await sendDecisionEmail(application, application.account_status, application.rejection_reason);
  return { application: await findOne(application.citizen_id), email };
}
