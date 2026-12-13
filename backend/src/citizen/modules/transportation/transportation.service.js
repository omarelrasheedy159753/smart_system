// modules/transportation/transportation.service.js — shapes DB rows into one object per route
import { AppError } from '../../../shared/middleware/error.middleware.js';
import * as repo from './transportation.repository.js';
import { busCode } from '../../../provider/modules/buses/providerBuses.service.js';

function groupByRoute(rows) {
  const map = new Map();
  for (const row of rows) {
    if (!map.has(row.route_id)) map.set(row.route_id, []);
    map.get(row.route_id).push(row);
  }
  return map;
}

function depotPath(rows = [], kind) {
  return rows
    .filter((p) => p.path_kind === kind)
    .map((p) => ({ order: p.point_order, lat: p.latitude, lng: p.longitude }));
}

function buildRoute(route, points = [], stops = [], depotRows = []) {
  return {
    route_id: route.route_id,
    route_name: route.route_name,
    // Station where the buses rest between loops (null when the route has none)
    depot: route.depot_id ? {
      depot_id: route.depot_id,
      name: route.depot_name,
      lat: route.depot_lat,
      lng: route.depot_lng,
      rest_minutes: route.rest_minutes,
      out_points: depotPath(depotRows, 'depot_out'),
      in_points: depotPath(depotRows, 'depot_in'),
    } : null,
    // Schedule set by the provider (null when the route has none yet)
    schedule: route.frequency_minutes ? {
      service_start: route.service_start,
      service_end: route.service_end,
      frequency_minutes: route.frequency_minutes,
      service_days: route.service_days,
    } : null,
    trip_minutes: route.trip_minutes,
    bus_codes: (route.bus_ids || []).map(busCode),
    points: points.map((p) => ({
      order: p.point_order,
      lat: p.latitude,
      lng: p.longitude,
    })),
    stops: stops.map((s) => ({
      stop_id: s.stop_id,
      order: s.stop_order,
      name: s.stop_name,
      lat: s.latitude,
      lng: s.longitude,
      twin_lat: s.twin_latitude ?? s.latitude,
      twin_lng: s.twin_longitude ?? s.longitude,
    })),
  };
}

export async function getAllRoutes() {
  const [routes, points, stops, depotPaths] = await Promise.all([
    repo.findAllRoutes(),
    repo.findPoints(),
    repo.findStops(),
    repo.findDepotPaths(),
  ]);

  const pointsByRoute = groupByRoute(points);
  const stopsByRoute = groupByRoute(stops);
  const depotByRoute = groupByRoute(depotPaths);

  return routes.map((route) => buildRoute(
    route,
    pointsByRoute.get(route.route_id),
    stopsByRoute.get(route.route_id),
    depotByRoute.get(route.route_id)
  ));
}

// Trips running now and coming up soon, for the bus simulation
export async function getLiveTrips() {
  const rows = await repo.findLiveTrips();
  return {
    server_time: new Date().toISOString(),
    trips: rows.map((t) => ({
      round_id: t.round_id,
      route_id: t.route_id,
      bus_code: busCode(t.bus_id),
      license_plate: t.license_plate,
      capacity: t.capacity,
      direction: t.direction,
      trip_type: t.trip_type || 'passenger',
      delayed: t.status === 'delayed',
      start_at: new Date(t.date_time_start).toISOString(),
      end_at: new Date(t.date_time_end).toISOString(),
    })),
  };
}

export async function getRouteById(routeId) {
  if (!Number.isInteger(routeId) || routeId <= 0) {
    throw new AppError('Invalid route id.', 400);
  }

  const route = await repo.findRouteById(routeId);
  if (!route) {
    throw new AppError('Route not found.', 404);
  }

  const [points, stops, depotPaths] = await Promise.all([
    repo.findPoints([routeId]),
    repo.findStops([routeId]),
    repo.findDepotPaths([routeId]),
  ]);

  return buildRoute(route, points, stops, depotPaths);
}
