// modules/provider-depots/providerDepots.controller.js — HTTP handlers
import * as depotsService from './providerDepots.service.js';

const handle = (fn, status = 200) => async (req, res, next) => {
  try {
    res.status(status).json({ success: true, ...(await fn(req)) });
  } catch (err) {
    next(err);
  }
};

// GET /api/provider/depots
export const list = handle(async (req) => ({ depots: await depotsService.listDepots(req.provider.id) }));

// POST /api/provider/depots
export const create = handle(async (req) => ({ depot: await depotsService.addDepot(req.provider.id, req.body) }), 201);

// PUT /api/provider/depots/:id
export const update = handle(async (req) => ({ depot: await depotsService.editDepot(req.provider.id, req.params.id, req.body) }));

// DELETE /api/provider/depots/:id
export const remove = handle(async (req) => {
  await depotsService.removeDepot(req.provider.id, req.params.id);
  return { message: 'Depot removed.' };
});
