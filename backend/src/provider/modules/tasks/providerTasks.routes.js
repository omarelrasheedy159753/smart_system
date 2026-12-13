// modules/provider-tasks/providerTasks.routes.js — /api/provider/tasks
import { Router } from 'express';
import { authenticateProvider } from '../../middleware/provider.middleware.js';
import * as service from './providerTasks.service.js';
import { findTask } from './providerTasks.repository.js';
import { sendEvidenceFile } from '../../../shared/modules/issue-images/issueImages.js';
import { AppError } from '../../../shared/middleware/error.middleware.js';

const router = Router();
router.use(authenticateProvider);

const handle = (fn, status = 200) => async (req, res, next) => {
  try { res.status(status).json({ success: true, ...(await fn(req)) }); } catch (err) { next(err); }
};

router.get('/', handle(async (req) => ({ tasks: await service.listTasks(req.provider.id) })));
router.get('/performance', handle(async (req) => ({ performance: await service.getPerformance(req.provider.id, req.query.month) })));
router.post('/', handle(async (req) => ({ task: await service.addTask(req.provider.id, req.body) }), 201));
router.put('/:id', handle(async (req) => ({ task: await service.editTask(req.provider.id, req.params.id, req.body) })));
router.patch('/:id/status', handle(async (req) => ({ task: await service.moveTask(req.provider.id, req.params.id, req.body) })));
// Proof photos an employee attached when marking this provider's task done
router.get('/:id/evidence/:evidenceId', async (req, res, next) => {
  try {
    const taskId = Number(req.params.id);
    const task = Number.isInteger(taskId) && taskId > 0 && taskId <= 2147483647 ? await findTask(req.provider.id, taskId) : null;
    if (!task) throw new AppError('File not found.', 404);
    await sendEvidenceFile(res, task.task_id, req.params.evidenceId);
  } catch (err) { next(err); }
});
router.delete('/:id', handle(async (req) => {
  await service.removeTask(req.provider.id, req.params.id);
  return { message: 'Task deleted.' };
}));

export default router;
