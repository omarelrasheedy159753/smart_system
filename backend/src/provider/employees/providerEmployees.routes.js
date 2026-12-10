// provider/employees/providerEmployees.routes.js — /api/provider/employees
import { Router } from 'express';
import { authenticateProvider } from '../middleware/provider.middleware.js';
import * as controller from './providerEmployees.controller.js';

const router = Router();
router.use(authenticateProvider);

router.get('/', controller.list);
router.get('/:id', controller.get);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.remove);

export default router;
