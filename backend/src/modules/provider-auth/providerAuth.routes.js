// modules/provider-auth/providerAuth.routes.js — provider portal login
import { Router } from 'express';
import { login, me, logout } from './providerAuth.controller.js';
import { authenticateProvider } from '../../middleware/provider.middleware.js';

const router = Router();

router.post('/login', login);
router.post('/logout', logout);
router.get('/me', authenticateProvider, me);

export default router;
