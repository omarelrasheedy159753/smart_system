// employee/tasks/employeeTasks.service.js — the tasks assigned to the signed-in employee
import { AppError } from '../../shared/middleware/error.middleware.js';
import * as tasks from '../../provider/tasks/providerTasks.repository.js';
import { saveWork } from '../../provider/tasks/taskWork.repository.js';
import { checkEvidence } from '../../shared/issue-images/issueImages.js';

export const listTasks = (employee) => tasks.findEmployeeTasks(employee.provider_id, employee.employee_id);

// A task the employee does not own looks like a task that does not exist
export async function ownTask(employee, id) {
  const taskId = Number(id);
  if (!Number.isInteger(taskId) || taskId <= 0 || taskId > 2147483647) throw new AppError('Task not found.', 404);
  const task = await tasks.findTask(employee.provider_id, taskId);
  if (!task || task.employee_id !== employee.employee_id) throw new AppError('Task not found.', 404);
  return task;
}

function checkNote(value, task) {
  const note = value ?? task.employee_note ?? '';
  if (typeof note !== 'string' || note.length > 4000) throw new AppError('Work notes must be 4,000 characters or less.', 400);
  return note.trim();
}

// Marking a task done needs at least one photo as proof for the provider
export async function completeTask(employee, id, body, files) {
  const task = await ownTask(employee, id);
  const evidence = checkEvidence(files || []);
  if (!evidence.length) throw new AppError('Add at least one photo of the finished work.', 400);
  await saveWork(employee.provider_id, { ...task, status: 'completed', progress: 100,
    employee_note: checkNote(body?.employee_note, task) }, task.task_id, employee.employee_id, evidence);
  return ownTask(employee, task.task_id);
}

// Progress updates; finishing a task goes through completeTask (with photos)
export async function updateProgress(employee, id, body) {
  const task = await ownTask(employee, id);
  if (body?.status === 'completed') throw new AppError('Add photos of the finished work to mark this task done.', 400);
  if (!body || !['todo', 'in_progress', 'in_review'].includes(body.status)) throw new AppError('Choose a valid task status.', 400);
  const progress = body.progress === undefined ? task.progress : Number(body.progress);
  if (!Number.isInteger(progress) || progress < 0 || progress > 100) throw new AppError('Progress must be between 0 and 100.', 400);
  await saveWork(employee.provider_id, { ...task, status: body.status,
    progress, employee_note: checkNote(body.employee_note, task) }, task.task_id, employee.employee_id);
  return ownTask(employee, task.task_id);
}
