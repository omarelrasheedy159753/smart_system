// modules/provider-buses/providerBuses.routes.js — a provider's own fleet
import { Router } from 'express';
import { list, getOne, create, update, remove } from './providerBuses.controller.js';
import { authenticateProvider } from '../../middleware/provider.middleware.js';

const router = Router();

router.use(authenticateProvider);

router.get('/', list);
router.get('/:id', getOne);
router.post('/', create);
router.put('/:id', update);
router.delete('/:id', remove);

export default router;
