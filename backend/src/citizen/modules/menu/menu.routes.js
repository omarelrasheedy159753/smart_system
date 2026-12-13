import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { list, getById, create, update, remove } from './menu.controller.js';

const router = Router();

router.use(authenticate);

router.get('/', list);
router.get('/:id', getById);
router.post('/', create);
router.put('/:id', update);
router.delete('/:id', remove);

export default router;
