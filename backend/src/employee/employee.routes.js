// employee/employee.routes.js — everything under /api/employee
import { Router } from 'express';
import { authenticateEmployee } from './middleware/employee.middleware.js';
import { chatRoutes } from '../shared/direct-chat/directChat.routes.js';
import authRoutes from './auth/employeeAuth.routes.js';
import tasksRoutes from './tasks/employeeTasks.routes.js';

const router = Router();

router.use('/auth', authRoutes); // login and logout are public; /me checks the token itself
router.use(authenticateEmployee);
router.use('/chats', chatRoutes('employee'));
router.use('/tasks', tasksRoutes);

export default router;
