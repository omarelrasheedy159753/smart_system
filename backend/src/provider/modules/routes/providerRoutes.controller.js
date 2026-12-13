// modules/provider-routes/providerRoutes.controller.js — HTTP handlers
import * as routesService from './providerRoutes.service.js';

const handle = (fn, status = 200) => async (req, res, next) => {
  try {
    const data = await fn(req);
    res.status(status).json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
};

// GET /api/provider/routes
export const list = handle(async (req) => ({ routes: await routesService.listRoutes(req.provider.id) }));

// GET /api/provider/routes/:id
export const getOne = handle(async (req) => ({ route: await routesService.getRoute(req.provider.id, req.params.id) }));

// POST /api/provider/routes/preview
export const preview = handle(async (req) => ({ preview: await routesService.previewRoute(req.provider.id, req.body) }));

// POST /api/provider/routes
export const create = handle((req) => routesService.saveRoute(req.provider.id, null, req.body), 201);

// PUT /api/provider/routes/:id
export const update = handle((req) => routesService.saveRoute(req.provider.id, req.params.id, req.body));

// PATCH /api/provider/routes/:id/status
export const setStatus = handle(async (req) => ({
  route: await routesService.setRouteStatus(req.provider.id, req.params.id, req.body),
}));
