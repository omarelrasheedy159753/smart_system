import bcrypt from 'bcryptjs';
import { AppError } from '../../../shared/middleware/error.middleware.js';
import * as repo from './providerEmployees.repository.js';

export const ACCOUNT_STATUSES = ['active', 'inactive'];
export const DUTY_STATUSES = ['on_duty', 'off_duty', 'on_leave'];

function text(value, label, max, required = false) {
  if (value !== undefined && value !== null && typeof value !== 'string') throw new AppError(`${label} must be text.`, 400);
  const clean = (value || '').trim();
  if (required && clean.length < 2) throw new AppError(`${label} must be at least 2 characters.`, 400);
  if (clean.length > max) throw new AppError(`${label} must be ${max} characters or less.`, 400);
  return clean || null;
}

export function validateEmployee(body, { creating = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new AppError('Enter the employee details.', 400);
  const full_name = text(body.full_name, 'Full name', 150, true);
  const email = text(body.email, 'Email', 255, true).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new AppError('Enter a valid email address.', 400);
  const job_title = text(body.job_title, 'Role', 120, true);
  const phone = text(body.phone, 'Phone', 30);
  if (phone && !/^[+\d][\d\s().-]{5,29}$/.test(phone)) throw new AppError('Enter a valid phone number.', 400);
  const team = text(body.team, 'Team', 100);
  const assignment = text(body.assignment, 'Assignment', 200);
  const account_status = body.account_status ?? 'active';
  if (!ACCOUNT_STATUSES.includes(account_status)) throw new AppError('Choose a valid account status.', 400);
  const requestedDuty = body.duty_status ?? 'off_duty';
  if (!DUTY_STATUSES.includes(requestedDuty)) throw new AppError('Choose a valid duty status.', 400);
  const duty_status = account_status === 'inactive' ? 'off_duty' : requestedDuty;
  const joined_at = body.joined_at || null;
  if (joined_at !== null && (typeof joined_at !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(joined_at)
    || !Number.isFinite(Date.parse(`${joined_at}T00:00:00Z`)) || new Date(`${joined_at}T00:00:00Z`).toISOString().slice(0, 10) !== joined_at)) {
    throw new AppError('Choose a valid joined date.', 400);
  }
  const work_history = text(body.work_history, 'Work history', 8000);
  let password;
  if (creating || (body.password !== undefined && body.password !== '')) {
    if (typeof body.password !== 'string' || body.password.length < 8 || Buffer.byteLength(body.password, 'utf8') > 72) {
      throw new AppError('Password must be at least 8 characters and at most 72 UTF-8 bytes.', 400);
    }
    password = body.password;
  }
  return { employee: { full_name, email, job_title, phone, team, assignment, duty_status, account_status, joined_at, work_history }, password };
}

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0 || id > 2147483647) throw new AppError('Employee not found.', 404);
  return id;
}

async function save(operation) {
  try { return await operation(); }
  catch (err) {
    if (err.code === '23505') throw new AppError('An employee account already uses this email address.', 409);
    throw err;
  }
}

export async function listEmployees(providerId) {
  const employees = await repo.findEmployees(providerId);
  return { employees, counts: {
    total: employees.length,
    active: employees.filter((employee) => employee.account_status === 'active').length,
    on_duty: employees.filter((employee) => employee.account_status === 'active' && employee.duty_status === 'on_duty').length,
    drivers: employees.filter((employee) => /driver|chauffeur|سائق/i.test(employee.job_title)).length,
  } };
}

export async function getEmployee(providerId, employeeId) {
  const employee = await repo.findEmployee(providerId, parseId(employeeId));
  if (!employee) throw new AppError('Employee not found.', 404);
  return employee;
}

export async function addEmployee(providerId, body) {
  const { employee, password } = validateEmployee(body, { creating: true });
  const hash = await bcrypt.hash(password, 12);
  return save(() => repo.createEmployee(providerId, employee, hash));
}

export async function editEmployee(providerId, employeeId, body) {
  const id = parseId(employeeId);
  await getEmployee(providerId, id);
  const { employee, password } = validateEmployee(body);
  const hash = password === undefined ? null : await bcrypt.hash(password, 12);
  const updated = await save(() => repo.updateEmployee(providerId, id, employee, hash));
  if (!updated) throw new AppError('Employee not found.', 404);
  return updated;
}

export async function removeEmployee(providerId, employeeId) {
  const removed = await repo.removeEmployee(providerId, parseId(employeeId));
  if (!removed) throw new AppError('Employee not found.', 404);
}
