// provider/issues/providerIssues.routes.js — /api/provider/issues
import { Router } from 'express';
import { authenticateProvider } from '../middleware/provider.middleware.js';
import * as controller from './providerIssues.controller.js';

const router = Router();
router.use(authenticateProvider);

router.get('/', controller.list);
router.get('/availability', controller.availability);
router.get('/:id', controller.get);
router.get('/:id/images/:imageId', controller.image);
router.post('/:id/assign', controller.assign);

export default router;
