// modules/provider-services/providerServices.controller.js — HTTP handlers
import * as servicesService from './providerServices.service.js';

// GET /api/provider/services
export async function list(req, res, next) {
  try {
    const data = await servicesService.listServices(req.provider.id);
    res.status(200).json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
}

// GET /api/provider/services/:id
export async function getOne(req, res, next) {
  try {
    const service = await servicesService.getService(req.provider.id, req.params.id);
    res.status(200).json({ success: true, service });
  } catch (err) {
    next(err);
  }
}

// POST /api/provider/services
export async function create(req, res, next) {
  try {
    const service = await servicesService.addService(req.provider.id, req.body);
    res.status(201).json({ success: true, service });
  } catch (err) {
    next(err);
  }
}

// PUT /api/provider/services/:id
export async function update(req, res, next) {
  try {
    const service = await servicesService.editService(req.provider.id, req.params.id, req.body);
    res.status(200).json({ success: true, service });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/provider/services/:id/status
export async function setStatus(req, res, next) {
  try {
    const service = await servicesService.setServiceStatus(req.provider.id, req.params.id, req.body);
    res.status(200).json({ success: true, service });
  } catch (err) {
    next(err);
  }
}
