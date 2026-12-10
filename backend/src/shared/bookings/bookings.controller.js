// shared/bookings/bookings.controller.js — HTTP handlers for service bookings.
// The citizen portal requests and tracks them; the provider portal confirms and completes them.
import * as service from './bookings.service.js';

const run = (operation) => async (req, res, next) => {
  try { await operation(req, res); } catch (err) { next(err); }
};

export function bookingsController(role) {
  const ownerId = (req) => (role === 'provider' ? req.provider.id : req.user.id);
  return {
    list: run(async (req, res) => {
      res.json({ success: true, bookings: await service.listBookings(role, ownerId(req)) });
    }),
    get: run(async (req, res) => {
      res.json({ success: true, booking: await service.getBooking(role, ownerId(req), req.params.id) });
    }),
    updateStatus: run(async (req, res) => {
      res.json({ success: true, booking: await service.updateStatus(role, ownerId(req), req.params.id, req.body) });
    }),
    // citizens only
    request: run(async (req, res) => {
      res.status(201).json({ success: true, booking: await service.requestBooking(ownerId(req), req.body) });
    }),
  };
}
