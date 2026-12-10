// modules/transportation/transportation.routes.js — read-only routes, path points and stops
import { Router } from 'express';
import { listRoutes, getRoute, liveTrips } from './transportation.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';

const router = Router();

// Same as the LiveTracking page: only signed-in citizens
router.use(authenticate);

router.get('/routes', listRoutes);
router.get('/routes/:id', getRoute);
router.get('/live', liveTrips);

export default router;
