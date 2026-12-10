// modules/provider-rounds/providerRounds.controller.js — HTTP handlers
import * as roundsService from './providerRounds.service.js';

// GET /api/provider/trips?route_id=1&date=2026-11-25
export async function list(req, res, next) {
  try {
    const data = await roundsService.listTrips(req.provider.id, req.query);
    res.status(200).json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/provider/trips/:id  { action: 'delay', minutes } | { action: 'cancel' }
export async function update(req, res, next) {
  try {
    const trip = await roundsService.updateTrip(req.provider.id, req.params.id, req.body);
    res.status(200).json({ success: true, trip });
  } catch (err) {
    next(err);
  }
}
