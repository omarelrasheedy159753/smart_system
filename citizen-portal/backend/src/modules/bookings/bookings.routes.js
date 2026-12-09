import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authenticateProvider } from '../../middleware/provider.middleware.js';
import * as service from './bookings.service.js';

function routes(role, authenticateOwner) {
  const router = Router();
  router.use(authenticateOwner);
  const ownerId = (req) => role === 'provider' ? req.provider.id : req.user.id;
  const handle = (operation) => async (req, res, next) => {
    try { await operation(req, res); } catch (err) { next(err); }
  };
  router.get('/', handle(async (req, res) => {
    res.json({ success: true, bookings: await service.listBookings(role, ownerId(req)) });
  }));
  router.get('/:id', handle(async (req, res) => {
    res.json({ success: true, booking: await service.getBooking(role, ownerId(req), req.params.id) });
  }));
  router.patch('/:id/status', handle(async (req, res) => {
    res.json({ success: true, booking: await service.updateStatus(role, ownerId(req), req.params.id, req.body) });
  }));
  if (role === 'citizen') {
    router.post('/', handle(async (req, res) => {
      res.status(201).json({ success: true, booking: await service.requestBooking(ownerId(req), req.body) });
    }));
  }
  return router;
}

export const citizenBookingsRoutes = routes('citizen', authenticate);
export const providerBookingsRoutes = routes('provider', authenticateProvider);
