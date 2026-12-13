// modules/complaints/complaints.service.js — rules for citizen complaints
import { AppError } from '../../middleware/error.middleware.js';
import * as repo from './complaints.repository.js';

export const CATEGORIES = [
  'Service quality',
  'Late or missed appointment',
  'Price or billing',
  'Staff behaviour',
  'Damage or safety',
  'Transportation',
  'City issue',
  'Other',
];
export const STATUSES = ['open', 'in_review', 'resolved'];

function parseId(value, label = 'Complaint') {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0 || id > 2147483647) throw new AppError(`${label} not found.`, 404);
  return id;
}

function cleanText(value, label, min, max) {
  if (typeof value !== 'string') throw new AppError(`Enter the ${label.toLowerCase()}.`, 400);
  const text = value.trim();
  if (text.length < min) throw new AppError(`${label} must be at least ${min} characters.`, 400);
  if (text.length > max) throw new AppError(`${label} must be ${max} characters or less.`, 400);
  return text;
}

// ---------- citizen ----------

export async function listRecipients() {
  const { providers, adminId } = await repo.findRecipients();
  return {
    recipients: [
      ...(adminId ? [{ recipient_role: 'admin', recipient_id: null, name: 'City administration' }] : []),
      ...providers.map((p) => ({ recipient_role: 'provider', recipient_id: p.provider_id, name: p.organization_name, email: p.email })),
    ],
    categories: CATEGORIES,
  };
}

export async function listForCitizen(citizenId) {
  await repo.markDelivered('citizen', citizenId);
  return repo.findFor('citizen', citizenId);
}

export async function createForCitizen(citizenId, body) {
  if (!body || typeof body !== 'object') throw new AppError('Enter the complaint details.', 400);
  const category = CATEGORIES.includes(body.category) ? body.category : null;
  if (!category) throw new AppError('Choose a complaint category.', 400);
  const subject = cleanText(body.subject, 'Subject', 3, 200);
  const description = cleanText(body.description, 'Description', 5, 4000);

  let provider_id = null;
  let admin_id = null;
  if (body.recipient_role === 'provider') {
    provider_id = parseId(body.recipient_id, 'Provider');
    if (!(await repo.providerExists(provider_id))) throw new AppError('Choose a provider from the list.', 400);
  } else if (body.recipient_role === 'admin') {
    admin_id = (await repo.findRecipients()).adminId;
    if (!admin_id) throw new AppError('The city administration is not available right now.', 503);
  } else {
    throw new AppError('Choose who the complaint is for.', 400);
  }

  const id = await repo.create(citizenId, { provider_id, admin_id, category, subject, description });
  return repo.findOne(id, 'citizen');
}

async function citizenComplaint(citizenId, complaintId) {
  const complaint = await repo.findOne(parseId(complaintId), 'citizen');
  if (!complaint || complaint.citizen_id !== citizenId) throw new AppError('Complaint not found.', 404);
  return complaint;
}

export async function threadForCitizen(citizenId, complaintId) {
  const complaint = await citizenComplaint(citizenId, complaintId);
  await repo.markRead(complaint.conversation_id, 'citizen');
  return { complaint: { ...complaint, unread_count: 0 }, messages: await repo.findMessages(complaint.conversation_id) };
}

// A citizen reply on a resolved complaint opens it again
export async function citizenReply(citizenId, complaintId, body) {
  const complaint = await citizenComplaint(citizenId, complaintId);
  const text = cleanText(body?.message_text, 'Message', 1, 4000);
  const next = complaint.status === 'resolved' ? 'open' : complaint.status;
  await repo.markRead(complaint.conversation_id, 'citizen');
  const message = await repo.addMessage(complaint, 'citizen', text, next);
  return { message, complaint: await repo.findOne(complaint.complaint_id, 'citizen') };
}

// ---------- staff: a provider (its own complaints) or the city administration ----------
// role is 'provider' or 'admin'; ownerId is the provider id or the admin id

export async function listCitizensForAdmin() {
  return repo.findCitizensForAdmin();
}

export async function startCitizenConversation(adminId, citizenIdValue, body) {
  const citizenId = parseId(citizenIdValue, 'Citizen');
  const subject = cleanText(body?.subject, 'Subject', 3, 200);
  const description = cleanText(body?.message_text, 'Message', 1, 4000);
  if (!(await repo.citizenExists(citizenId))) throw new AppError('Citizen not found.', 404);
  const id = await repo.create(citizenId, {
    provider_id: null, admin_id: adminId, category: 'Other', subject, description,
  }, 'admin');
  return repo.findOne(id, 'admin');
}

export async function listForStaff(role, ownerId) {
  await repo.markDelivered(role, ownerId);
  const complaints = await repo.findFor(role, ownerId);
  const count = (s) => complaints.filter((c) => c.status === s).length;
  return {
    complaints,
    counts: { all: complaints.length, open: count('open'), in_review: count('in_review'), resolved: count('resolved') },
    unread: complaints.reduce((sum, c) => sum + c.unread_count, 0),
  };
}

async function staffComplaint(role, ownerId, complaintId) {
  const complaint = await repo.findOne(parseId(complaintId), role);
  const allowed = complaint && (role === 'provider' ? complaint.provider_id === ownerId : complaint.admin_id !== null);
  if (!allowed) throw new AppError('Complaint not found.', 404);
  return complaint;
}

export async function threadForStaff(role, ownerId, complaintId) {
  const complaint = await staffComplaint(role, ownerId, complaintId);
  await repo.markRead(complaint.conversation_id, role);
  return { complaint: { ...complaint, unread_count: 0 }, messages: await repo.findMessages(complaint.conversation_id) };
}

// Replying to a new complaint puts it "in review" unless a status is chosen
export async function staffReply(role, ownerId, complaintId, body) {
  const complaint = await staffComplaint(role, ownerId, complaintId);
  const text = cleanText(body?.message_text, 'Reply', 1, 4000);
  const next = body?.status ?? (complaint.status === 'open' ? 'in_review' : complaint.status);
  if (!STATUSES.includes(next)) throw new AppError('Choose a valid status.', 400);
  // Answering means the citizen's messages were read
  await repo.markRead(complaint.conversation_id, role);
  const message = await repo.addMessage(complaint, role, text, next);
  return { message, complaint: await repo.findOne(complaint.complaint_id, role) };
}

export async function staffSetStatus(role, ownerId, complaintId, body) {
  const complaint = await staffComplaint(role, ownerId, complaintId);
  if (!STATUSES.includes(body?.status)) throw new AppError('Choose a valid status.', 400);
  if (body.status === 'resolved') {
    const messages = await repo.findMessages(complaint.conversation_id);
    if (!messages.some((m) => m.sender_role === role)) {
      throw new AppError('Reply to the citizen before marking the complaint resolved.', 400);
    }
  }
  await repo.setStatus(complaint.complaint_id, body.status);
  return repo.findOne(complaint.complaint_id, role);
}
