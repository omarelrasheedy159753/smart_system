// admin/auth/adminAuth.routes.js — admin portal login (/api/admin/auth)
import { Router } from 'express';
import { authenticateAdmin } from '../middleware/admin.middleware.js';
import * as controller from './adminAuth.controller.js';

const router = Router();

router.post('/login', controller.login);
router.get('/me', authenticateAdmin, controller.me);
router.post('/logout', controller.logout);

export default router;
