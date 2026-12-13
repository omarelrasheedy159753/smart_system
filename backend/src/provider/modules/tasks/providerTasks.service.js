// modules/provider-tasks/providerTasks.service.js — task board rules and team performance
import { AppError } from '../../../shared/middleware/error.middleware.js';
import { zonedTimeMs, localDate, SERVICE_TIME_ZONE } from '../../utils/tripPlanner.js';
import * as repo from './providerTasks.repository.js';
import { saveWork } from './taskWork.repository.js';
import pool from '../../../shared/config/db.js';
import { syncIssueStatus } from '../issues/providerIssues.repository.js';

export const PRIORITIES = ['low', 'medium', 'high'];
export const STATUSES = ['todo', 'in_progress', 'in_review', 'completed', 'cancelled'];

function parseId(value, label = 'Task') {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0 || id > 2147483647) throw new AppError(`${label} not found.`, 404);
  return id;
}

function text(value, label, max, { required = false } = {}) {
  if (value != null && typeof value !== 'string') throw new AppError(`${label} must be text.`, 400);
  const clean = (value || '').trim();
  if (required && clean.length < 2) throw new AppError(`${label} must be at least 2 characters.`, 400);
  if (clean.length > max) throw new AppError(`${label} must be ${max} characters or less.`, 400);
  return clean || null;
}

export function validateTask(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new AppError('Enter the task details.', 400);
  const title = text(body.title, 'Title', 200, { required: true });
  const description = text(body.description, 'Description', 2000);

  const priority = body.priority ?? 'medium';
  if (!PRIORITIES.includes(priority)) throw new AppError('Choose a valid priority.', 400);
  const status = body.status ?? 'todo';
  if (!STATUSES.includes(status)) throw new AppError('Choose a valid status.', 400);

  let progress = body.progress == null || body.progress === '' ? 0 : Number(body.progress);
  if (!Number.isInteger(progress) || progress < 0 || progress > 100) throw new AppError('Progress must be a whole number from 0 to 100.', 400);
  if (status === 'completed') progress = 100;
  if (status === 'todo' && body.progress == null) progress = 0;

  let employee_id = null;
  if (body.employee_id != null && body.employee_id !== '') employee_id = parseId(body.employee_id, 'Employee');

  let due_at = null;
  if (body.due_at != null && body.due_at !== '') {
    const ms = Date.parse(body.due_at);
    if (typeof body.due_at !== 'string' || !Number.isFinite(ms)) throw new AppError('Choose a valid due date and time.', 400);
    due_at = new Date(ms).toISOString();
  }

  const booking_id = body.booking_id == null || body.booking_id === '' ? null : parseId(body.booking_id, 'Booking');
  return { title, description, priority, status, progress, employee_id, due_at, booking_id };
}

async function checkEmployee(providerId, employeeId) {
  if (employeeId !== null && !(await repo.employeeBelongs(providerId, employeeId))) {
    throw new AppError('Assign the task to an employee from your own team.', 400);
  }
}

export async function listTasks(providerId) {
  return repo.findTasks(providerId);
}

export async function getTask(providerId, taskId) {
  const task = await repo.findTask(providerId, parseId(taskId));
  if (!task) throw new AppError('Task not found.', 404);
  return task;
}

export async function addTask(providerId, body) {
  const data = validateTask(body);
  await checkEmployee(providerId, data.employee_id);
  const id = await saveWork(providerId, data);
  return repo.findTask(providerId, id);
}

export async function editTask(providerId, taskId, body) {
  const current = await getTask(providerId, taskId);
  const data = validateTask({ ...body, booking_id: current.booking_id || body?.booking_id });
  await checkEmployee(providerId, data.employee_id);
  await saveWork(providerId, data, current.task_id);
  return repo.findTask(providerId, current.task_id);
}

// Move a card to another column (keeps everything else)
export async function moveTask(providerId, taskId, body = {}) {
  const current = await getTask(providerId, taskId);
  if (!body || !STATUSES.includes(body.status)) throw new AppError('Choose a valid status.', 400);
  let progress = current.progress;
  if (body.status === 'completed') progress = 100;
  else if (current.status === 'completed') progress = Math.min(progress, 90);
  return editTask(providerId, current.task_id, {
    ...current,
    due_at: current.due_at ? new Date(current.due_at).toISOString() : null,
    status: body.status,
    progress,
  });
}

export async function removeTask(providerId, taskId) {
  const task = await getTask(providerId, taskId);
  if (task.booking_id) throw new AppError('Booking tasks are kept with their work records. Cancel the booking instead.', 409);
  if (!(await repo.deleteTask(providerId, parseId(taskId)))) throw new AppError('Task not found.', 404);
  if (task.issue_id) await syncIssueStatus(pool, task.issue_id);
}

// ---------- performance ----------

// "2026-10" -> start/end of that month in the service time zone
function monthWindow(month) {
  const [y, m] = month.split('-').map(Number);
  const start = zonedTimeMs(`${month}-01`, 0);
  const next = m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, '0')}-01`;
  return { start, end: zonedTimeMs(next, 0) };
}

function shiftMonth(month, delta) {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

const pct = (part, whole) => (whole ? Math.round((part / whole) * 1000) / 10 : null);

// Completion = completed / tasks of the month. On time = completed by its due time
// (only tasks that have a due time count for on-time).
function summarize(tasks) {
  tasks = tasks.filter((task) => task.status !== 'cancelled');
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === 'completed');
  const withDue = completed.filter((t) => t.due_at);
  const onTime = withDue.filter((t) => t.completed_at && new Date(t.completed_at) <= new Date(t.due_at));
  return {
    total,
    completed: completed.length,
    completion_rate: pct(completed.length, total),
    on_time_rate: pct(onTime.length, withDue.length),
  };
}

export async function getPerformance(providerId, monthParam, nowMs = Date.now()) {
  const currentMonth = localDate(nowMs, SERVICE_TIME_ZONE).slice(0, 7);
  const month = monthParam ?? currentMonth;
  if (typeof month !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new AppError('Choose a valid month (YYYY-MM).', 400);

  const trendMonths = Array.from({ length: 6 }, (_, i) => shiftMonth(month, i - 5));
  const { start: from } = monthWindow(trendMonths[0]);
  const { start, end } = monthWindow(month);
  const [tasks, employees, openCounts] = await Promise.all([
    repo.findTasksDueBetween(providerId, new Date(from).toISOString(), new Date(end).toISOString()),
    repo.findActiveEmployees(providerId),
    repo.findOpenTaskCounts(providerId),
  ]);

  const inMonth = (t, s, e) => {
    const due = new Date(t.month_at).getTime();
    return due >= s && due < e;
  };
  const monthTasks = tasks.filter((t) => inMonth(t, start, end));
  const previous = monthWindow(shiftMonth(month, -1));
  const previousSummary = summarize(tasks.filter((t) => inMonth(t, previous.start, previous.end)));
  const summary = summarize(monthTasks);

  const openByEmployee = new Map(openCounts.map((r) => [r.employee_id, r]));
  const active = employees.filter((e) => e.account_status === 'active');
  const busy = active.filter((e) => openByEmployee.get(e.employee_id)?.open_tasks > 0).length;

  return {
    month,
    summary: {
      ...summary,
      previous_completion_rate: previousSummary.completion_rate,
      previous_on_time_rate: previousSummary.on_time_rate,
      open_tasks: openCounts.reduce((sum, r) => sum + r.open_tasks, 0),
      overdue_tasks: openCounts.reduce((sum, r) => sum + r.overdue, 0),
      active_employees: active.length,
      busy_employees: busy,
      utilization: pct(busy, active.length),
    },
    trend: trendMonths.map((m) => {
      const w = monthWindow(m);
      const s = summarize(tasks.filter((t) => inMonth(t, w.start, w.end)));
      return { month: m, completion_rate: s.completion_rate, total: s.total };
    }),
    scorecard: employees.map((e) => {
      const s = summarize(monthTasks.filter((t) => t.employee_id === e.employee_id));
      const open = openByEmployee.get(e.employee_id);
      return {
        employee_id: e.employee_id,
        full_name: e.full_name,
        job_title: e.job_title,
        account_status: e.account_status,
        ...s,
        open_tasks: open?.open_tasks ?? 0,
        overdue: open?.overdue ?? 0,
      };
    }),
  };
}
