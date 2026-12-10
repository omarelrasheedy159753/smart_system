// admin/dashboard/adminDashboard.controller.js — HTTP handlers
import * as service from './adminDashboard.service.js';

// GET /api/admin/dashboard
export async function show(req, res, next) {
  try {
    res.set('Cache-Control', 'no-store');
    res.json({ success: true, dashboard: await service.loadDashboard() });
  } catch (err) {
    next(err);
  }
}
