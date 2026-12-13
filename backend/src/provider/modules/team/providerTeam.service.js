// modules/provider-team/providerTeam.service.js — employee complaints, team channels and announcements
import { AppError } from '../../../shared/middleware/error.middleware.js';
import * as repo from './providerTeam.repository.js';

export const COMPLAINT_STATUSES = ['open', 'in_review', 'resolved'];
export const COMPLAINT_CATEGORIES = ['Scheduling & workload', 'Pay & benefits', 'Equipment & vehicles', 'Facilities', 'Safety', 'Colleagues & conduct', 'Other'];
export const RESOLUTION_CATEGORIES = ['Schedule adjustment', 'Equipment replaced', 'Policy clarified', 'Facility repaired', 'Payment corrected', 'No action needed', 'Other'];
const DEFAULT_CHANNEL = { name: 'operations', description: 'Daily dispatch and coordination' };

function parseId(value, label) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0 || id > 2147483647) throw new AppError(`${label} not found.`, 404);
  return id;
}

function text(value, label, max, { required = false, min = 2 } = {}) {
  if (value != null && typeof value !== 'string') throw new AppError(`${label} must be text.`, 400);
  const clean = (value || '').trim();
  if (required && clean.length < min) throw new AppError(min > 1 ? `${label} must be at least ${min} characters.` : `Enter ${label.toLowerCase()}.`, 400);
  if (clean.length > max) throw new AppError(`${label} must be ${max} characters or less.`, 400);
  return clean || null;
}

function optionalDate(value, label) {
  if (value == null || value === '') return null;
  const ms = Date.parse(value);
  if (typeof value !== 'string' || !Number.isFinite(ms)) throw new AppError(`Choose a valid ${label}.`, 400);
  return new Date(ms).toISOString();
}

// ---------- complaints ----------
export async function listComplaints(providerId) {
  const complaints = await repo.findComplaints(providerId);
  const count = (s) => complaints.filter((c) => c.status === s).length;
  return {
    complaints,
    counts: { all: complaints.length, open: count('open'), in_review: count('in_review'), resolved: count('resolved') },
    categories: COMPLAINT_CATEGORIES,
    resolution_categories: RESOLUTION_CATEGORIES,
  };
}

export async function addComplaint(providerId, body = {}) {
  const employee_id = parseId(body.employee_id, 'Employee');
  if (!(await repo.employeeBelongs(providerId, employee_id))) throw new AppError('Choose an employee from your own team.', 400);
  const category = body.category || 'Other';
  if (!COMPLAINT_CATEGORIES.includes(category)) throw new AppError('Choose a valid category.', 400);
  const data = {
    employee_id,
    category,
    title: text(body.title, 'Title', 200, { required: true }),
    description: text(body.description, 'Description', 4000, { required: true, min: 5 }),
    handled_by: text(body.handled_by, 'Handled by', 150),
    response_due: optionalDate(body.response_due, 'response due date'),
  };
  const id = await repo.createComplaint(providerId, data);
  return repo.findComplaint(providerId, id);
}

export async function respond(providerId, complaintId, body = {}) {
  const id = parseId(complaintId, 'Complaint');
  const current = await repo.findComplaint(providerId, id);
  if (!current) throw new AppError('Complaint not found.', 404);
  const status = body.status ?? current.status;
  if (!COMPLAINT_STATUSES.includes(status)) throw new AppError('Choose a valid status.', 400);
  const resolution_category = body.resolution_category || null;
  if (resolution_category && !RESOLUTION_CATEGORIES.includes(resolution_category)) throw new AppError('Choose a valid resolution category.', 400);
  const reply = body.reply === undefined ? current.reply : text(body.reply, 'Reply', 4000);
  if (status === 'resolved' && !reply) throw new AppError('Write a reply before marking the complaint resolved.', 400);
  await repo.respondToComplaint(providerId, id, {
    status,
    reply,
    resolution_category: resolution_category ?? current.resolution_category,
    handled_by: text(body.handled_by, 'Handled by', 150),
  });
  return repo.findComplaint(providerId, id);
}

// ---------- channels ----------
export async function listChannels(providerId) {
  let channels = await repo.findChannels(providerId);
  if (!channels.length) {
    // Every team starts with one channel
    await repo.createChannel(providerId, DEFAULT_CHANNEL.name, DEFAULT_CHANNEL.description);
    channels = await repo.findChannels(providerId);
  }
  return channels;
}

export async function addChannel(providerId, body = {}) {
  const raw = text(body.name, 'Channel name', 50, { required: true });
  const name = raw.replace(/^#/, '').toLowerCase().replace(/\s+/g, '-');
  if (!/^[\p{L}\p{N}][\p{L}\p{N}_-]*$/u.test(name)) throw new AppError('Use letters, numbers, - or _ in the channel name.', 400);
  try {
    await repo.createChannel(providerId, name, text(body.description, 'Description', 200));
  } catch (err) {
    if (err.code === '23505') throw new AppError('A channel with this name already exists.', 409);
    throw err;
  }
  return listChannels(providerId);
}

export async function removeChannel(providerId, channelId) {
  const channels = await repo.findChannels(providerId);
  if (channels.length <= 1) throw new AppError('Keep at least one channel.', 409);
  if (!(await repo.deleteChannel(providerId, parseId(channelId, 'Channel')))) throw new AppError('Channel not found.', 404);
}

async function channelFor(providerId, channelId) {
  const channel = await repo.findChannel(providerId, parseId(channelId, 'Channel'));
  if (!channel) throw new AppError('Channel not found.', 404);
  return channel;
}

export async function listMessages(providerId, channelId) {
  const channel = await channelFor(providerId, channelId);
  const [messages, sender] = await Promise.all([repo.findMessages(channel.channel_id), repo.providerName(providerId)]);
  return { channel, messages: messages.map((m) => ({ ...m, sender_name: m.sender_role === 'provider' ? sender : m.employee_name })) };
}

export async function postMessage(providerId, channelId, body = {}) {
  const channel = await channelFor(providerId, channelId);
  const message = text(body.body, 'Message', 4000, { required: true, min: 1 });
  const saved = await repo.createMessage(channel.channel_id, message);
  return { ...saved, sender_name: await repo.providerName(providerId) };
}

// ---------- announcements ----------
export function listAnnouncements(providerId) {
  return repo.findAnnouncements(providerId);
}

export function addAnnouncement(providerId, body = {}) {
  return repo.createAnnouncement(providerId, {
    title: text(body.title, 'Title', 200, { required: true }),
    body: text(body.body, 'Announcement', 4000, { required: true, min: 5 }),
    pinned: body.pinned === true,
  });
}

export async function pinAnnouncement(providerId, id, body = {}) {
  if (typeof body.pinned !== 'boolean') throw new AppError('pinned must be true or false.', 400);
  const updated = await repo.setAnnouncementPinned(providerId, parseId(id, 'Announcement'), body.pinned);
  if (!updated) throw new AppError('Announcement not found.', 404);
  return updated;
}

export async function removeAnnouncement(providerId, id) {
  if (!(await repo.deleteAnnouncement(providerId, parseId(id, 'Announcement')))) throw new AppError('Announcement not found.', 404);
}
