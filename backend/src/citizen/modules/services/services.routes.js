// modules/services/services.routes.js — active services for signed-in citizens
import { Router } from 'express';
import { list, getOne } from './services.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.get('/', list);
router.get('/:id', getOne);

export default router;
