// modules/provider-routes/providerRoutes.routes.js — a provider's own routes
import { Router } from 'express';
import { list, getOne, preview, create, update, setStatus } from './providerRoutes.controller.js';
import { authenticateProvider } from '../../middleware/provider.middleware.js';

const router = Router();

router.use(authenticateProvider);

router.get('/', list);
router.post('/preview', preview);
router.post('/', create);
router.get('/:id', getOne);
router.put('/:id', update);
router.patch('/:id/status', setStatus);

export default router;
