// modules/provider-routes/providerRoutes.service.js
// Routes with stops, road path and schedule. Saving a schedule creates the
// trips (rounds) for the next 7 days, which citizens then see.
import { AppError } from '../../middleware/error.middleware.js';
import { busCode } from '../provider-buses/providerBuses.service.js';
import { buildRoadPath } from '../../utils/roadPath.js';
import { stopDistances } from '../../utils/routeGeometry.js';
import {
  tripMinutes, requiredBuses, stopOffsetsMinutes, parseTime, formatTime,
  planTrips, planDates, LAYOVER_MINUTES, MIN_GAP_MINUTES, MIN_FREQUENCY_MINUTES, cycleMinutes, isDepotLoop, loopStaggerMinutes,
} from '../../utils/tripPlanner.js';
import * as repo from './providerRoutes.repository.js';

const MINUTE_MS = 60 * 1000;
const MAX_STOPS = 30;
const MIN_STOP_GAP_M = 30;

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new AppError('Route not found.', 404);
  return id;
}

function isCoord(lat, lng) {
  return Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

// ---------- input checks ----------

export function validateStops(stops) {
  if (!Array.isArray(stops) || stops.length < 2) {
    throw new AppError('Add at least 2 stops on the map.', 400);
  }
  if (stops.length > MAX_STOPS) throw new AppError(`A route can have at most ${MAX_STOPS} stops.`, 400);

  const clean = stops.map((s, i) => {
    const name = typeof s?.name === 'string' ? s.name.trim() : '';
    if (!name) throw new AppError(`Give stop ${i + 1} a name.`, 400);
    if (name.length > 150) throw new AppError(`Stop ${i + 1} name is too long (max 150 characters).`, 400);
    const lat = Number(s.lat);
    const lng = Number(s.lng);
    if (!isCoord(lat, lng)) throw new AppError(`Stop ${i + 1} has an invalid location.`, 400);
    const twinLat = s.twin_lat == null ? lat : Number(s.twin_lat);
    const twinLng = s.twin_lng == null ? lng : Number(s.twin_lng);
    if (!isCoord(twinLat, twinLng)) throw new AppError(`Stop ${i + 1} twin has an invalid location.`, 400);
    return { name, lat, lng, twin_lat: twinLat, twin_lng: twinLng };
  });

  for (let i = 1; i < clean.length; i++) {
    const a = clean[i - 1];
    const b = clean[i];
    const dLat = (b.lat - a.lat) * 111320;
    const dLng = (b.lng - a.lng) * 111320 * Math.cos((a.lat * Math.PI) / 180);
    if (Math.hypot(dLat, dLng) < MIN_STOP_GAP_M) {
      throw new AppError(`Stops ${i} and ${i + 1} are too close together (less than ${MIN_STOP_GAP_M} m).`, 400);
    }
  }
  return clean;
}

export function validateSchedule(schedule) {
  if (schedule == null) return null;
  const start = parseTime(schedule.service_start);
  const end = parseTime(schedule.service_end);
  if (start === null) throw new AppError('Enter a valid start time (HH:MM).', 400);
  if (end === null) throw new AppError('Enter a valid end time (HH:MM).', 400);
  if (end <= start) throw new AppError('The end time must be after the start time.', 400);

  const frequency = Number(schedule.frequency_minutes);
  if (!Number.isInteger(frequency) || frequency < MIN_FREQUENCY_MINUTES || frequency > 240) {
    throw new AppError(`Frequency must be a whole number from ${MIN_FREQUENCY_MINUTES} to 240 minutes, so buses are at least ${MIN_FREQUENCY_MINUTES} minutes apart.`, 400);
  }

  const days = Array.isArray(schedule.service_days)
    ? [...new Set(schedule.service_days.map(Number))].sort((a, b) => a - b)
    : [];
  if (!days.length || days.some((d) => !Number.isInteger(d) || d < 0 || d > 6)) {
    throw new AppError('Choose at least one service day.', 400);
  }

  const busIds = Array.isArray(schedule.bus_ids)
    ? [...new Set(schedule.bus_ids.map(Number))]
    : [];
  if (busIds.some((id) => !Number.isInteger(id) || id <= 0)) throw new AppError('Choose valid buses.', 400);

  return {
    service_start: formatTime(start),
    service_end: formatTime(end),
    frequency_minutes: frequency,
    service_days: days,
    bus_ids: busIds,
  };
}

export function validateRouteBody(body = {}) {
  const name = typeof body.route_name === 'string' ? body.route_name.trim().replace(/\s+/g, ' ') : '';
  if (name.length < 2) throw new AppError('Enter a route name (at least 2 characters).', 400);
  if (name.length > 150) throw new AppError('Route name is too long (max 150 characters).', 400);
  return {
    route_name: name,
    stops: validateStops(body.stops),
    schedule: validateSchedule(body.schedule),
  };
}

// ---------- shaping ----------

function shapeSummary(row) {
  return {
    route_id: row.route_id,
    route_name: row.route_name,
    is_active: row.is_active,
    stop_count: row.stop_count,
    first_stop: row.first_stop,
    last_stop: row.last_stop,
    bus_ids: row.bus_ids,
    bus_codes: row.bus_ids.map(busCode),
    service_start: row.service_start,
    service_end: row.service_end,
    frequency_minutes: row.frequency_minutes,
    service_days: row.service_days,
    trip_minutes: row.trip_minutes,
    depot_id: row.depot_id,
    depot_name: row.depot_name,
    rest_minutes: row.rest_minutes,
    depot_out_minutes: row.depot_out_minutes,
    depot_in_minutes: row.depot_in_minutes,
    next_trip_at: row.next_trip_at,
    has_delay: row.has_delay,
  };
}

async function routeDetail(providerId, routeId) {
  const route = await repo.findRoute(providerId, routeId);
  if (!route) throw new AppError('Route not found.', 404);
  const [stops, paths, buses] = await Promise.all([
    repo.findStops(routeId), repo.findPaths(routeId), repo.findRouteBuses(routeId),
  ]);
  const points = paths.forward;
  const along = stopDistances(points, stops);
  return {
    route_id: route.route_id,
    route_name: route.route_name,
    is_active: route.is_active,
    depot_id: route.depot_id,
    depot_name: route.depot_name,
    rest_minutes: route.rest_minutes,
    depot_out_minutes: route.depot_out_minutes,
    depot_in_minutes: route.depot_in_minutes,
    stops,
    points,
    paths,
    trip_minutes: route.trip_minutes,
    stop_offsets_minutes: route.trip_minutes ? stopOffsetsMinutes(along, route.trip_minutes) : null,
    schedule: route.frequency_minutes ? {
      service_start: route.service_start,
      service_end: route.service_end,
      frequency_minutes: route.frequency_minutes,
      service_days: route.service_days,
      bus_ids: buses.map((b) => b.bus_id),
    } : null,
    buses: buses.map((b) => ({ ...b, code: busCode(b.bus_id) })),
    required_buses: route.trip_minutes && route.frequency_minutes
      ? requiredBuses(route.trip_minutes, route.frequency_minutes, {
        restMinutes: route.rest_minutes ?? LAYOVER_MINUTES,
        depotOutMinutes: route.depot_out_minutes ?? 0,
        depotInMinutes: route.depot_in_minutes ?? 0,
      })
      : null,
    loop_stagger_minutes: route.trip_minutes && isDepotLoop({ depotOutMinutes: route.depot_out_minutes, depotInMinutes: route.depot_in_minutes })
      ? loopStaggerMinutes(
        (route.depot_out_minutes ?? 0) + route.trip_minutes + (route.depot_in_minutes ?? 0) + (route.rest_minutes ?? LAYOVER_MINUTES),
        buses.length,
        route.rest_minutes ?? LAYOVER_MINUTES,
      )
      : null,
  };
}

// ---------- trips ----------

/**
 * Create trips for a route for the next 7 days.
 * Trips that would already be on the road right now are included, so buses
 * appear on the citizens' map as soon as the route is saved (instead of only
 * from the next departure). New trips start at least 10 minutes after any trip
 * of this route that has already started, and each bus starts only after its
 * current trip ends.
 */
export async function generateTrips(db, routeId, schedule, tripMin, busIds, nowMs = Date.now()) {
  if (!schedule || !busIds.length) return 0;

  const latest = await repo.latestStartedTripStart(db, routeId);
  const fromMs = Math.max(
    nowMs - tripMin * MINUTE_MS + 1000, // still running now
    latest ? new Date(latest).getTime() + MIN_GAP_MINUTES * MINUTE_MS : -Infinity
  );

  const busState = {};
  const restMinutes = schedule.restMinutes ?? LAYOVER_MINUTES;
  const loop = isDepotLoop(schedule);
  for (const row of await repo.busStates(db, busIds, routeId)) {
    // Station loop: a bus still on a passenger trip drives back to the station first
    const driveBack = loop && row.trip_type === 'passenger' ? (schedule.depotInMinutes ?? 0) : 0;
    busState[row.bus_id] = {
      freeAt: new Date(row.date_time_end).getTime() + (driveBack + restMinutes) * MINUTE_MS,
      nextDirection: row.direction === 'forward' ? 'backward' : 'forward',
    };
  }

  const { trips, error } = planTrips({
    schedule: {
      serviceStart: parseTime(schedule.service_start),
      serviceEnd: parseTime(schedule.service_end),
      frequency: schedule.frequency_minutes,
      days: schedule.service_days,
      tripMin,
      restMinutes: schedule.restMinutes,
      depotOutMinutes: schedule.depotOutMinutes,
      depotInMinutes: schedule.depotInMinutes,
      reservedStarts: await repo.futurePassengerStarts(db, routeId),
    },
    busIds,
    fromMs,
    dates: planDates(nowMs),
    busState,
  });
  if (error) throw new AppError(error, 400);
  return repo.insertTrips(db, routeId, trips);
}

// Postgres exclusion rules on rounds (bus overlap / 10-minute gap)
// and unique constraint violations (23505) that escape the pre-checks
function tripConflict(err) {
  if (err.code === '23P01') {
    return new AppError(
      err.constraint === 'rounds_bus_no_overlap'
        ? 'One of the buses already has another trip at the same time. Choose other buses or change the hours.'
        : `Trips in the same direction on this route must start at least ${MIN_GAP_MINUTES} minutes apart.`,
      409
    );
  }
  if (err.code === '23505') {
    // Map constraint names to human-readable messages
    const constraint = err.constraint || '';
    if (constraint.includes('route_name') || constraint.includes('routes_')) {
      return new AppError('You already have a route with this name.', 409);
    }
    if (constraint.includes('route_buses') || constraint.includes('bus')) {
      return new AppError('One of the selected buses is already assigned to this route.', 409);
    }
    if (constraint.includes('route_stops') || constraint.includes('stop')) {
      return new AppError('Two stops on this route have the same name or position. Rename or remove one.', 409);
    }
    return new AppError('A duplicate value was detected. Check the route details and try again.', 409);
  }
  return err;
}

// ---------- public API ----------

export async function listRoutes(providerId) {
  return (await repo.findRoutesByProvider(providerId)).map(shapeSummary);
}

export async function getRoute(providerId, routeId) {
  return routeDetail(providerId, parseId(routeId));
}

// Road path + trip time for stops being edited (nothing is saved)
export async function previewRoute(providerId, body = {}) {
  const stops = validateStops(body.stops);
  const path = await buildRoadPath(stops);
  let tripMin = tripMinutes(path.distanceMeters, stops.length);

  // Line B uses the twin stops in reverse order
  const backwardStops = [...stops].reverse().map((s) => ({ name: s.name, lat: s.twin_lat ?? s.lat, lng: s.twin_lng ?? s.lng }));
  const backwardPath = await buildRoadPath(backwardStops);
  const backwardTripMin = tripMinutes(backwardPath.distanceMeters, backwardStops.length);
  if (backwardTripMin > tripMin) tripMin = backwardTripMin;

  // Depot drives when the draft has a depot
  const depotId = body.depot_id == null ? null : Number(body.depot_id);
  let depotOutMinutes = 0;
  let depotInMinutes = 0;
  let depotOutPath = null;
  let depotInPath = null;
  if (depotId !== null && Number.isInteger(depotId) && depotId > 0) {
    const depotMod = await import('../provider-depots/providerDepots.repository.js');
    const depot = providerId ? await depotMod.findDepot(providerId, depotId) : null;
    if (depot) {
      const first = stops[0];
      const last = stops[stops.length - 1];
      depotOutPath = await buildRoadPath([{ name: depot.depot_name, lat: depot.lat, lng: depot.lng }, { name: first.name, lat: first.lat, lng: first.lng }]);
      depotInPath = await buildRoadPath([{ name: last.name, lat: last.lat, lng: last.lng }, { name: depot.depot_name, lat: depot.lat, lng: depot.lng }]);
      depotOutMinutes = tripMinutes(depotOutPath.distanceMeters, 2);
      depotInMinutes = tripMinutes(depotInPath.distanceMeters, 2);
    }
  }

  const restMinutes = body.rest_minutes == null ? LAYOVER_MINUTES : Number(body.rest_minutes);
  const frequency = Number(body.frequency_minutes);
  return {
    points: path.points,
    backward_points: backwardPath.points,
    depot_out_points: depotOutPath?.points ?? [],
    depot_in_points: depotInPath?.points ?? [],
    distance_km: Math.round(path.distanceMeters / 100) / 10,
    trip_minutes: tripMin,
    depot_out_minutes: depotOutMinutes,
    depot_in_minutes: depotInMinutes,
    cycle_minutes: cycleMinutes(tripMin, {
      restMinutes: Number.isInteger(restMinutes) ? restMinutes : LAYOVER_MINUTES,
      depotOutMinutes,
      depotInMinutes,
    }),
    required_buses: Number.isInteger(frequency) && frequency >= MIN_FREQUENCY_MINUTES
      ? requiredBuses(tripMin, frequency, { restMinutes, depotOutMinutes, depotInMinutes })
      : null,
    // Station loop: buses leave the station this many minutes apart (bus 1, bus 2 after N min, …)
    loop_stagger_minutes: depotOutMinutes || depotInMinutes
      ? loopStaggerMinutes(depotOutMinutes + tripMin + depotInMinutes + (Number.isInteger(restMinutes) ? restMinutes : LAYOVER_MINUTES), Math.max(1, Number(body.bus_count) || 1), Number.isInteger(restMinutes) ? restMinutes : LAYOVER_MINUTES)
      : null,
    road_following: path.roadFollowing,
    warning: path.warning,
  };
}

export async function saveRoute(providerId, routeId, body) {
  const id = routeId == null ? null : parseId(routeId);
  if (id !== null && !(await repo.findRoute(providerId, id))) throw new AppError('Route not found.', 404);

  const data = validateRouteBody(body);
  if (await repo.routeNameTaken(providerId, data.route_name, id)) {
    throw new AppError('You already have a route with this name.', 409);
  }

  const busIds = data.schedule?.bus_ids ?? [];
  const depotId = body.depot_id == null ? null : Number(body.depot_id);
  if (depotId !== null && (!Number.isInteger(depotId) || depotId <= 0)) throw new AppError('Choose a valid depot.', 400);
  if (depotId !== null) {
    const depot = await (await import('../provider-depots/providerDepots.repository.js')).findDepot(providerId, depotId);
    if (!depot) throw new AppError('Choose a depot from your own fleet.', 400);
  }
  const restMinutes = body.rest_minutes == null ? LAYOVER_MINUTES : Number(body.rest_minutes);
  if (!Number.isInteger(restMinutes) || restMinutes < 1 || restMinutes > 120) throw new AppError('Rest time must be between 1 and 120 minutes.', 400);

  if (busIds.length) {
    const owned = await repo.findBuses(providerId, busIds);
    if (owned.length !== busIds.length) throw new AppError('Choose buses from your own fleet.', 400);
    const unavailable = owned.filter((b) => b.status !== 'available');
    if (unavailable.length) {
      throw new AppError(`${unavailable.map((b) => busCode(b.bus_id)).join(', ')} is not available (maintenance or retired).`, 409);
    }
    // A bus may serve more than one route; the trip planner and the database
    // overlap rules make sure it is never on two trips at the same time.
  }

  // Road path (outside the transaction: it calls the routing service)
  const path = await buildRoadPath(data.stops);
  let tripMin = tripMinutes(path.distanceMeters, data.stops.length);

  // Line B: twin stops in reverse order
  const backwardStops = [...data.stops].reverse().map((s) => ({ name: s.name, lat: s.twin_lat ?? s.lat, lng: s.twin_lng ?? s.lng }));
  const backwardPath = await buildRoadPath(backwardStops);
  const backwardTripMin = tripMinutes(backwardPath.distanceMeters, backwardStops.length);
  if (backwardTripMin > tripMin) tripMin = backwardTripMin;

  // Depot drives (no passengers) when a depot is chosen
  let depotOutMinutes = 0;
  let depotInMinutes = 0;
  let depotOutPath = null;
  let depotInPath = null;
  if (depotId !== null) {
    const depotMod = await import('../provider-depots/providerDepots.repository.js');
    const depot = await depotMod.findDepot(providerId, depotId);
    const first = data.stops[0];
    const last = data.stops[data.stops.length - 1];
    depotOutPath = await buildRoadPath([{ name: depot.depot_name, lat: depot.lat, lng: depot.lng }, { name: first.name, lat: first.lat, lng: first.lng }]);
    depotInPath = await buildRoadPath([{ name: last.name, lat: last.lat, lng: last.lng }, { name: depot.depot_name, lat: depot.lat, lng: depot.lng }]);
    depotOutMinutes = tripMinutes(depotOutPath.distanceMeters, 2);
    depotInMinutes = tripMinutes(depotInPath.distanceMeters, 2);
    if (data.schedule) {
      data.schedule.depotOutMinutes = depotOutMinutes;
      data.schedule.depotInMinutes = depotInMinutes;
    }
  }

  if (data.schedule) data.schedule.restMinutes = restMinutes;
  if (data.schedule && busIds.length) {
    const needed = requiredBuses(tripMin, data.schedule.frequency_minutes, {
      restMinutes,
      depotOutMinutes,
      depotInMinutes,
    });
    if (busIds.length < needed) {
      const extra = { restMinutes, depotOutMinutes, depotInMinutes };
      const cycle = cycleMinutes(tripMin, extra);
      const how = isDepotLoop(extra)
        ? `station → first stop → last stop → station, then ${restMinutes} min rest at the station`
        : `line A, line B and ${restMinutes} min rest at each end`;
      const from = isDepotLoop(extra) ? 'from the first stop' : 'from both ends';
      throw new AppError(
        `A full cycle takes ${cycle} min (${how}). For a bus every ${data.schedule.frequency_minutes} min ${from} you need at least ${needed} bus${needed === 1 ? '' : 'es'}. You chose ${busIds.length}.`,
        400
      );
    }
  }

  const row = {
    route_name: data.route_name,
    service_start: data.schedule?.service_start ?? null,
    service_end: data.schedule?.service_end ?? null,
    frequency_minutes: data.schedule?.frequency_minutes ?? null,
    service_days: data.schedule?.service_days ?? null,
    trip_minutes: tripMin,
    depot_id: depotId,
    rest_minutes: restMinutes,
    depot_out_minutes: depotOutMinutes,
    depot_in_minutes: depotInMinutes,
  };

  const db = await repo.getClient();
  let savedId = id;
  let tripsCreated = 0;
  try {
    await db.query('BEGIN');
    if (savedId === null) savedId = await repo.insertRoute(db, providerId, row);
    else await repo.updateRoute(db, providerId, savedId, row);

    await repo.replaceStops(db, savedId, data.stops);
    await repo.replacePoints(db, savedId, path.points, 'forward');
    await repo.replacePoints(db, savedId, backwardPath.points, 'backward');
    if (depotOutPath) await repo.replacePoints(db, savedId, depotOutPath.points, 'depot_out');
    if (depotInPath) await repo.replacePoints(db, savedId, depotInPath.points, 'depot_in');
    await repo.replaceRouteBuses(db, savedId, busIds);

    // Future trips are rebuilt from the new schedule
    await repo.deleteFutureTrips(db, savedId);
    const current = await repo.findRoute(providerId, savedId, db);
    if (current.is_active) {
      tripsCreated = await generateTrips(db, savedId, data.schedule, tripMin, busIds);
    }
    await db.query('COMMIT');
  } catch (err) {
    await db.query('ROLLBACK');
    throw tripConflict(err);
  } finally {
    db.release();
  }

  return {
    route: await routeDetail(providerId, savedId),
    trips_created: tripsCreated,
    warning: path.warning,
  };
}

export async function setRouteStatus(providerId, routeId, body = {}) {
  const id = parseId(routeId);
  if (typeof body.is_active !== 'boolean') throw new AppError('is_active must be true or false.', 400);
  const route = await repo.findRoute(providerId, id);
  if (!route) throw new AppError('Route not found.', 404);

  const db = await repo.getClient();
  try {
    await db.query('BEGIN');
    await repo.setActive(db, providerId, id, body.is_active);
    if (body.is_active) {
      // Back in service: rebuild trips from the saved schedule
      const buses = await repo.findRouteBuses(id);
      const usable = buses.filter((b) => b.status === 'available').map((b) => b.bus_id);
      await repo.deleteFutureTrips(db, id);
      if (route.frequency_minutes && usable.length) {
        await generateTrips(db, id, {
          service_start: route.service_start,
          service_end: route.service_end,
          frequency_minutes: route.frequency_minutes,
          service_days: route.service_days,
          restMinutes: route.rest_minutes,
          depotOutMinutes: route.depot_out_minutes,
          depotInMinutes: route.depot_in_minutes,
        }, route.trip_minutes, usable);
      }
    } else {
      // Out of service: citizens stop seeing upcoming trips
      await repo.cancelFutureTrips(db, id);
    }
    await db.query('COMMIT');
  } catch (err) {
    await db.query('ROLLBACK');
    throw tripConflict(err);
  } finally {
    db.release();
  }
  return routeDetail(providerId, id);
}
