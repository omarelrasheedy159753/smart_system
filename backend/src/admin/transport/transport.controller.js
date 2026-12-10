// admin/transport/transport.controller.js — HTTP handlers
import { handle } from '../../shared/utils/http.js';
import * as service from './transport.service.js';

// GET /api/admin/data/transport
export const overview = handle(() => service.getOverview());

// GET /api/admin/data/transit/routes
export const transitRoutes = handle(() => service.getTransitRoutes());

// GET /api/admin/data/transit/live
export const transitLive = handle(() => service.getLiveTrips());
