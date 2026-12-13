// modules/city-issues/cityIssues.routes.js — citizen issue reports
import { Router } from 'express';
import { createIssue, getIssueFile } from './cityIssues.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { acceptIssueFiles } from '../../../shared/modules/issue-images/issueImages.js';

const router = Router();

// Only signed-in citizens can report issues
router.use(authenticate);

router.post('/', acceptIssueFiles, createIssue);
router.get('/:id/images/:imageId', getIssueFile);

export default router;
