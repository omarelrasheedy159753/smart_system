// admin/citizen-approvals/citizenApprovals.routes.js — /api/admin/citizen-approvals
import { Router } from 'express';
import { authenticateAdmin } from '../middleware/admin.middleware.js';
import * as controller from './citizenApprovals.controller.js';

const router = Router();
router.use(authenticateAdmin);

router.get('/', controller.list);
router.get('/:id', controller.get);
router.get('/:id/document', controller.document);
router.post('/:id/approve', controller.approve);
router.post('/:id/reject', controller.reject);
router.post('/:id/resend-email', controller.resendEmail);

export default router;
