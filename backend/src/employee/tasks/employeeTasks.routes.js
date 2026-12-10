// employee/tasks/employeeTasks.routes.js — /api/employee/tasks (employee already authenticated)
import { Router } from 'express';
import { acceptIssueFiles } from '../../shared/issue-images/issueImages.js';
import * as controller from './employeeTasks.controller.js';

const router = Router();

router.get('/', controller.list);
router.get('/:id', controller.get);
router.get('/:id/images/:imageId', controller.issueImage);
router.get('/:id/evidence/:evidenceId', controller.evidenceImage);
router.post('/:id/complete', acceptIssueFiles, controller.complete);
router.patch('/:id/status', controller.updateStatus);

export default router;
