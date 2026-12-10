// admin/transport/transport.routes.js
//   /api/admin/data/transport   fleet and route overview
//   /api/admin/data/transit     the live map feed (routes and running trips)
import { Router } from 'express';
import { authenticateAdmin } from '../middleware/admin.middleware.js';
import * as controller from './transport.controller.js';

export const transportRoutes = Router();
transportRoutes.use(authenticateAdmin);
transportRoutes.get('/', controller.overview);

export const transitRoutes = Router();
transitRoutes.use(authenticateAdmin);
transitRoutes.get('/routes', controller.transitRoutes);
transitRoutes.get('/live', controller.transitLive);
