// citizen/complaints/complaints.routes.js — /api/complaints
import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { citizen } from '../../shared/complaints/complaints.controller.js';

const router = Router();
router.use(authenticate);

router.get('/recipients', citizen.recipients);
router.get('/', citizen.list);
router.post('/', citizen.create);
router.get('/:id', citizen.thread);
router.post('/:id/messages', citizen.reply);

export default router;
