// modules/provider-rounds/providerRounds.routes.js — trips (rounds) of a provider's routes
import { Router } from 'express';
import { list, update } from './providerRounds.controller.js';
import { authenticateProvider } from '../../middleware/provider.middleware.js';

const router = Router();

router.use(authenticateProvider);

router.get('/', list);
router.patch('/:id', update);

export default router;
