// shared/receipts/receipts.controller.js — HTTP handlers
import * as service from './receipts.service.js';

// POST /api/receipts/deliver — called while a portal tab is open and active
export async function deliver(req, res, next) {
  try {
    await service.markDelivered(req.body.role, req);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}
