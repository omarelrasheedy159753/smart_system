// provider/complaints/complaints.routes.js — /api/provider/citizen-complaints
// Complaints citizens sent to this provider.
import { Router } from 'express';
import { authenticateProvider } from '../middleware/provider.middleware.js';
import { staff } from '../../shared/complaints/complaints.controller.js';

const controller = staff('provider', (req) => req.provider.id);
const router = Router();
router.use(authenticateProvider);

router.get('/', controller.list);
router.get('/:id', controller.thread);
router.post('/:id/messages', controller.reply);
router.patch('/:id/status', controller.setStatus);

export default router;
