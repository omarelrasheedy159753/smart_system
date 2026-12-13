import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppError } from '../../../shared/middleware/error.middleware.js';
import { authenticateEmployee, EMPLOYEE_COOKIE } from '../../middleware/employee.middleware.js';
import { findEmployee } from './employee.repository.js';
import * as tasks from '../../../provider/modules/tasks/providerTasks.repository.js';
import { saveWork } from '../../../provider/modules/tasks/taskWork.repository.js';
import { chatRoutes } from '../../../shared/modules/direct-chat/directChat.routes.js';
import { sendIssueFile, sendEvidenceFile, acceptIssueFiles, checkEvidence } from '../../../shared/modules/issue-images/issueImages.js';

const router = Router();
const cookie = { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' };
const handle = (fn) => async (req, res, next) => { try { await fn(req, res); } catch (err) { next(err); } };

router.post('/auth/login', handle(async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) throw new AppError('Email and password are required.', 400);
  const account = await findEmployee(null, { email: email.trim(), password: true });
  if (!account || !await bcrypt.compare(password, account.password_hash)) throw new AppError('Invalid email or password.', 401);
  const { password_hash: _hash, ...employee } = account;
  const token = jwt.sign({ id: employee.employee_id, provider_id: employee.provider_id, role: 'employee' }, process.env.JWT_SECRET, { expiresIn: '1d' });
  res.cookie(EMPLOYEE_COOKIE, token, { ...cookie, maxAge: 86400000 }).json({ success: true, employee });
}));
router.post('/auth/logout', (req, res) => { res.clearCookie(EMPLOYEE_COOKIE, cookie).json({ success: true }); });
router.use(authenticateEmployee);
router.use('/chats', chatRoutes('employee'));
router.get('/auth/me', (req, res) => res.json({ success: true, employee: req.employee }));
router.get('/tasks', handle(async (req, res) => {
  res.json({ success: true, tasks: await tasks.findEmployeeTasks(req.employee.provider_id, req.employee.employee_id) });
}));

async function ownTask(employee, id) {
  const taskId = Number(id);
  if (!Number.isInteger(taskId) || taskId <= 0 || taskId > 2147483647) throw new AppError('Task not found.', 404);
  const task = await tasks.findTask(employee.provider_id, taskId);
  if (!task || task.employee_id !== employee.employee_id) throw new AppError('Task not found.', 404);
  return task;
}

router.get('/tasks/:id', handle(async (req, res) => {
  res.json({ success: true, task: await ownTask(req.employee, req.params.id) });
}));
// Photos of the issue this task works on (only for the assigned employee)
router.get('/tasks/:id/images/:imageId', handle(async (req, res) => {
  const task = await ownTask(req.employee, req.params.id);
  if (!task.issue_id) throw new AppError('File not found.', 404);
  await sendIssueFile(res, task.issue_id, req.params.imageId);
}));
// Proof photos the employee attached when finishing this task
router.get('/tasks/:id/evidence/:evidenceId', handle(async (req, res) => {
  const task = await ownTask(req.employee, req.params.id);
  await sendEvidenceFile(res, task.task_id, req.params.evidenceId);
}));

function checkNote(value, task) {
  const note = value ?? task.employee_note ?? '';
  if (typeof note !== 'string' || note.length > 4000) throw new AppError('Work notes must be 4,000 characters or less.', 400);
  return note.trim();
}

// Marking a task done needs at least one photo as proof for the provider
router.post('/tasks/:id/complete', acceptIssueFiles, handle(async (req, res) => {
  const task = await ownTask(req.employee, req.params.id);
  const evidence = checkEvidence(req.files || []);
  if (!evidence.length) throw new AppError('Add at least one photo of the finished work.', 400);
  await saveWork(req.employee.provider_id, { ...task, status: 'completed', progress: 100,
    employee_note: checkNote(req.body?.employee_note, task) }, task.task_id, req.employee.employee_id, evidence);
  res.json({ success: true, task: await ownTask(req.employee, task.task_id) });
}));

// Progress updates; finishing a task goes through /complete (with photos)
router.patch('/tasks/:id/status', handle(async (req, res) => {
  const task = await ownTask(req.employee, req.params.id);
  const body = req.body;
  if (body?.status === 'completed') throw new AppError('Add photos of the finished work to mark this task done.', 400);
  if (!body || !['todo', 'in_progress', 'in_review'].includes(body.status)) throw new AppError('Choose a valid task status.', 400);
  const progress = body.progress === undefined ? task.progress : Number(body.progress);
  if (!Number.isInteger(progress) || progress < 0 || progress > 100) throw new AppError('Progress must be between 0 and 100.', 400);
  await saveWork(req.employee.provider_id, { ...task, status: body.status,
    progress, employee_note: checkNote(body.employee_note, task) }, task.task_id, req.employee.employee_id);
  res.json({ success: true, task: await ownTask(req.employee, task.task_id) });
}));

export default router;
