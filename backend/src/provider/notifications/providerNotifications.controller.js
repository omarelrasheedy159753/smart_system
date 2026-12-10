// provider/notifications/providerNotifications.controller.js — HTTP handlers
import * as service from './providerNotifications.service.js';

// GET /api/provider/notifications — badge counts for the sidebar
export async function counts(req, res, next) {
  try {
    res.set('Cache-Control', 'no-store').json({ success: true, ...(await service.getCounts(req.provider.id)) });
  } catch (err) {
    next(err);
  }
}
