// modules/provider-services/providerServices.routes.js — a provider's own services
import { Router } from 'express';
import { list, getOne, create, update, setStatus } from './providerServices.controller.js';
import { authenticateProvider } from '../../middleware/provider.middleware.js';

const router = Router();

router.use(authenticateProvider);

router.get('/', list);
router.get('/:id', getOne);
router.post('/', create);
router.put('/:id', update);
router.patch('/:id/status', setStatus);

export default router;
