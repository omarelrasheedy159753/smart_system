// provider/tasks/providerTasks.controller.js — HTTP handlers
import { handle } from '../../shared/utils/http.js';
import * as service from './providerTasks.service.js';
import { sendEvidenceFile } from '../../shared/issue-images/issueImages.js';
import { AppError } from '../../shared/middleware/error.middleware.js';
import { findTask } from './providerTasks.repository.js';

export const list = handle(async (req) => ({ tasks: await service.listTasks(req.provider.id) }));
export const performance = handle(async (req) => ({ performance: await service.getPerformance(req.provider.id, req.query.month) }));
export const create = handle(async (req) => ({ task: await service.addTask(req.provider.id, req.body) }), 201);
export const update = handle(async (req) => ({ task: await service.editTask(req.provider.id, req.params.id, req.body) }));
export const move = handle(async (req) => ({ task: await service.moveTask(req.provider.id, req.params.id, req.body) }));
export const remove = handle(async (req) => {
  await service.removeTask(req.provider.id, req.params.id);
  return { message: 'Task deleted.' };
});

// Proof photos an employee attached when marking this provider's task done
export async function evidence(req, res, next) {
  try {
    const taskId = Number(req.params.id);
    const task = Number.isInteger(taskId) && taskId > 0 && taskId <= 2147483647 ? await findTask(req.provider.id, taskId) : null;
    if (!task) throw new AppError('File not found.', 404);
    await sendEvidenceFile(res, task.task_id, req.params.evidenceId);
  } catch (err) {
    next(err);
  }
}
