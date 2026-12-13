// modules/provider-issues/providerIssues.service.js — citizen issues, assignment and availability
import { AppError } from '../../../shared/middleware/error.middleware.js';
import { SERVICE_TIME_ZONE } from '../../utils/tripPlanner.js';
import { PRIORITIES } from '../tasks/providerTasks.service.js';
import * as repo from './providerIssues.repository.js';
import { sendIssueFile } from '../../../shared/modules/issue-images/issueImages.js';

export const TYPES = ['city', 'home'];
export const ISSUE_STATUSES = ['open', 'in_progress', 'resolved', 'closed'];
const MAX_WINDOW_MS = 7 * 24 * 3600 * 1000;
const MAX_EMPLOYEES = 20;

function parseId(value, label = 'Issue') {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0 || id > 2147483647) throw new AppError(`${label} not found.`, 404);
  return id;
}

export function parseWindow(startValue, endValue, nowMs = Date.now()) {
  const start = typeof startValue === 'string' ? Date.parse(startValue) : NaN;
  const end = typeof endValue === 'string' ? Date.parse(endValue) : NaN;
  if (!Number.isFinite(start) || !Number.isFinite(end)) throw new AppError('Choose a start and end time.', 400);
  if (end <= start) throw new AppError('The end time must be after the start time.', 400);
  if (end - start > MAX_WINDOW_MS) throw new AppError('A work window can be at most 7 days.', 400);
  if (end <= nowMs) throw new AppError('Choose a time window that has not already ended.', 400);
  return { start_at: new Date(start).toISOString(), end_at: new Date(end).toISOString() };
}

export function validateAssignment(body, nowMs = Date.now()) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new AppError('Enter the assignment details.', 400);
  const raw = Array.isArray(body.employee_ids) ? body.employee_ids : [];
  const employee_ids = [...new Set(raw.map((id) => parseId(id, 'Employee')))];
  if (!employee_ids.length) throw new AppError('Choose at least one employee.', 400);
  if (employee_ids.length > MAX_EMPLOYEES) throw new AppError(`Choose at most ${MAX_EMPLOYEES} employees.`, 400);
  const priority = body.priority ?? 'medium';
  if (!PRIORITIES.includes(priority)) throw new AppError('Choose a valid priority.', 400);
  if (body.note != null && typeof body.note !== 'string') throw new AppError('Note must be text.', 400);
  const note = (body.note || '').trim();
  if (note.length > 2000) throw new AppError('Note must be 2000 characters or less.', 400);
  return { employee_ids, priority, note, ...parseWindow(body.start_at, body.end_at, nowMs) };
}

const fmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: SERVICE_TIME_ZONE, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
});
const time = new Intl.DateTimeFormat('en-GB', { timeZone: SERVICE_TIME_ZONE, hour: '2-digit', minute: '2-digit' });

// "Ahmed Ali (#12) already has work from 27 Nov, 14:00 to 15:30 (Pothole on Maple St)."
export function describeConflicts(conflicts) {
  const lines = conflicts.map((c) => {
    const what = c.kind === 'booking' ? `a booking: ${c.title}` : c.title;
    return `${c.employee_name} (#${c.employee_id}) already has work from ${fmt.format(new Date(c.start_at))} to ${time.format(new Date(c.end_at))} (${what}).`;
  });
  return lines.join(' ');
}

export async function listIssues(providerId, query = {}) {
  const type = query.type || null;
  const status = query.status || null;
  if (type && !TYPES.includes(type)) throw new AppError('Choose city or home issues.', 400);
  if (status && !ISSUE_STATUSES.includes(status)) throw new AppError('Choose a valid status.', 400);
  return repo.findIssues(providerId, { type, status });
}

export async function getIssue(providerId, issueId) {
  const issue = await repo.findIssue(providerId, parseId(issueId));
  if (!issue) throw new AppError('Issue not found.', 404);
  return issue;
}

// Every active employee with the work that overlaps the window (empty = free)
export async function getAvailability(providerId, query = {}) {
  const { start_at, end_at } = parseWindow(query.start_at, query.end_at, 0);
  const issueId = query.issue_id ? parseId(query.issue_id) : null;
  const employees = await repo.findActiveEmployees(providerId);
  const conflicts = employees.length
    ? await repo.findConflicts(employees.map((e) => e.employee_id), start_at, end_at, issueId)
    : [];
  return employees.map((e) => ({
    ...e,
    busy: conflicts.filter((c) => c.employee_id === e.employee_id)
      .map(({ kind, ref_id, title, start_at: s, end_at: en }) => ({ kind, ref_id, title, start_at: s, end_at: en })),
  }));
}

// Files of an issue this provider can see
export async function sendFile(providerId, issueId, imageId, res) {
  const issue = await getIssue(providerId, issueId);
  await sendIssueFile(res, issue.issue_id, imageId);
}

export async function assignIssue(providerId, issueId, body) {
  const id = parseId(issueId);
  const input = validateAssignment(body);
  await repo.assignIssue(providerId, id, input, describeConflicts);
  return getIssue(providerId, id);
}
