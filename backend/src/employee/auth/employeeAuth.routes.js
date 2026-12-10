// employee/auth/employeeAuth.routes.js — /api/employee/auth
import { Router } from 'express';
import { authenticateEmployee } from '../middleware/employee.middleware.js';
import * as controller from './employeeAuth.controller.js';

const router = Router();

router.post('/login', controller.login);
router.post('/logout', controller.logout);
router.get('/me', authenticateEmployee, controller.me);

export default router;
