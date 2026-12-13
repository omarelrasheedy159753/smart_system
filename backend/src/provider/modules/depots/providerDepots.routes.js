// modules/provider-depots/providerDepots.routes.js — a provider's own depots
import { Router } from 'express';
import { list, create, update, remove } from './providerDepots.controller.js';
import { authenticateProvider } from '../../middleware/provider.middleware.js';

const router = Router();

router.use(authenticateProvider);

router.get('/', list);
router.post('/', create);
router.put('/:id', update);
router.delete('/:id', remove);

export default router;
