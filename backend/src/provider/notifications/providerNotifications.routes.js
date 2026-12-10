// provider/notifications/providerNotifications.routes.js — /api/provider/notifications
import { Router } from 'express';
import { authenticateProvider } from '../middleware/provider.middleware.js';
import * as controller from './providerNotifications.controller.js';

const router = Router();

router.get('/', authenticateProvider, controller.counts);

export default router;
