// modules/transportation/transportation.controller.js — HTTP handlers for routes and stops
import * as transportationService from './transportation.service.js';

// GET /api/transportation/routes
export async function listRoutes(req, res, next) {
  try {
    const routes = await transportationService.getAllRoutes();
    res.status(200).json({
      success: true,
      routes,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/transportation/live — trips running now and coming up
export async function liveTrips(req, res, next) {
  try {
    const data = await transportationService.getLiveTrips();
    res.status(200).json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
}

// GET /api/transportation/routes/:id
export async function getRoute(req, res, next) {
  try {
    const route = await transportationService.getRouteById(Number(req.params.id));
    res.status(200).json({
      success: true,
      route,
    });
  } catch (err) {
    next(err);
  }
}
