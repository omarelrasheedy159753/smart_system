// modules/services/services.controller.js — HTTP handlers for browsing services
import * as servicesService from './services.service.js';

// GET /api/services
export async function list(req, res, next) {
  try {
    const services = await servicesService.listServices();
    res.status(200).json({ success: true, services });
  } catch (err) {
    next(err);
  }
}

// GET /api/services/:id
export async function getOne(req, res, next) {
  try {
    const data = await servicesService.getService(req.params.id, req.query.provider_id);
    res.status(200).json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
}
