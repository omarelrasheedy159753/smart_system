// employee/tasks/employeeTasks.controller.js — HTTP handlers for /api/employee/tasks
import { handle } from '../../shared/utils/http.js';
import { AppError } from '../../shared/middleware/error.middleware.js';
import { sendIssueFile, sendEvidenceFile } from '../../shared/issue-images/issueImages.js';
import * as service from './employeeTasks.service.js';

export const list = handle(async (req) => ({ tasks: await service.listTasks(req.employee) }));
export const get = handle(async (req) => ({ task: await service.ownTask(req.employee, req.params.id) }));
export const complete = handle(async (req) => ({ task: await service.completeTask(req.employee, req.params.id, req.body, req.files) }));
export const updateStatus = handle(async (req) => ({ task: await service.updateProgress(req.employee, req.params.id, req.body) }));

const sendFile = (send) => async (req, res, next) => {
  try { await send(req, res); } catch (err) { next(err); }
};

// Photos of the issue this task works on (only for the assigned employee)
export const issueImage = sendFile(async (req, res) => {
  const task = await service.ownTask(req.employee, req.params.id);
  if (!task.issue_id) throw new AppError('File not found.', 404);
  await sendIssueFile(res, task.issue_id, req.params.imageId);
});

// Proof photos the employee attached when finishing this task
export const evidenceImage = sendFile(async (req, res) => {
  const task = await service.ownTask(req.employee, req.params.id);
  await sendEvidenceFile(res, task.task_id, req.params.evidenceId);
});
