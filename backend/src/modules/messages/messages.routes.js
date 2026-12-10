// modules/messages/messages.routes.js — routes for citizen messaging
import { Router } from 'express';
import { listConversations, getConversation, sendMessage } from './messages.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';

const router = Router();

// All message endpoints require authentication
router.use(authenticate);

router.get('/conversations', listConversations);
router.get('/conversations/:id', getConversation);
router.post('/conversations/:id/send', sendMessage);

export default router;
