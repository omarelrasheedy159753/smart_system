// provider/tasks/providerTasks.routes.js — /api/provider/tasks
import { Router } from 'express';
import { authenticateProvider } from '../middleware/provider.middleware.js';
import * as controller from './providerTasks.controller.js';

const router = Router();
router.use(authenticateProvider);

router.get('/', controller.list);
router.get('/performance', controller.performance);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.patch('/:id/status', controller.move);
router.get('/:id/evidence/:evidenceId', controller.evidence);
router.delete('/:id', controller.remove);

export default router;
