// modules/provider-buses/providerBuses.controller.js — HTTP handlers
import * as busesService from './providerBuses.service.js';

// GET /api/provider/buses
export async function list(req, res, next) {
  try {
    const data = await busesService.listBuses(req.provider.id);
    res.status(200).json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
}

// GET /api/provider/buses/:id
export async function getOne(req, res, next) {
  try {
    const bus = await busesService.getBus(req.provider.id, req.params.id);
    res.status(200).json({ success: true, bus });
  } catch (err) {
    next(err);
  }
}

// POST /api/provider/buses
export async function create(req, res, next) {
  try {
    const bus = await busesService.addBus(req.provider.id, req.body);
    res.status(201).json({ success: true, bus });
  } catch (err) {
    next(err);
  }
}

// PUT /api/provider/buses/:id
export async function update(req, res, next) {
  try {
    const bus = await busesService.editBus(req.provider.id, req.params.id, req.body);
    res.status(200).json({ success: true, bus });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/provider/buses/:id
export async function remove(req, res, next) {
  try {
    await busesService.removeBus(req.provider.id, req.params.id);
    res.status(200).json({ success: true, message: 'Bus removed.' });
  } catch (err) {
    next(err);
  }
}
