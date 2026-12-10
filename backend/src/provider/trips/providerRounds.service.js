// modules/provider-rounds/providerRounds.service.js — timetable, delay and cancel trips
import { AppError } from '../../shared/middleware/error.middleware.js';
import { busCode } from '../buses/providerBuses.service.js';
import { localDate, zonedTimeMs, addDays, MIN_GAP_MINUTES } from '../../shared/utils/tripPlanner.js';
import * as repo from './providerRounds.repository.js';

const MAX_DELAY_MINUTES = 120;

export function shapeTrip(row, nowMs = Date.now()) {
  const start = new Date(row.date_time_start).getTime();
  const end = new Date(row.date_time_end).getTime();
  let state = row.status; // scheduled | delayed | cancelled
  if (row.status !== 'cancelled') {
    if (end <= nowMs) state = 'completed';
    else if (start <= nowMs) state = row.status === 'delayed' ? 'delayed' : 'on_route';
  }
  return {
    round_id: row.round_id,
    route_id: row.route_id,
    bus_id: row.bus_id,
    bus_code: busCode(row.bus_id),
    license_plate: row.license_plate,
    direction: row.direction,
    trip_type: row.trip_type || 'passenger',
    status: row.status,
    state,
    start_at: new Date(start).toISOString(),
    end_at: new Date(end).toISOString(),
  };
}

export async function listTrips(providerId, query = {}) {
  const routeId = Number(query.route_id);
  if (!Number.isInteger(routeId) || routeId <= 0 || !(await repo.routeBelongsTo(providerId, routeId))) {
    throw new AppError('Route not found.', 404);
  }
  const date = /^\d{4}-\d{2}-\d{2}$/.test(query.date ?? '') ? query.date : localDate(Date.now());
  const from = new Date(zonedTimeMs(date, 0)).toISOString();
  const to = new Date(zonedTimeMs(addDays(date, 1), 0)).toISOString();
  const trips = (await repo.findTripsForDay(providerId, routeId, from, to)).map((t) => shapeTrip(t));
  return { date, trips };
}

export async function updateTrip(providerId, roundId, body = {}) {
  const id = Number(roundId);
  const trip = Number.isInteger(id) && id > 0 ? await repo.findTrip(providerId, id) : null;
  if (!trip) throw new AppError('Trip not found.', 404);
  if (trip.status === 'cancelled') throw new AppError('This trip is already cancelled.', 409);
  if (new Date(trip.date_time_end).getTime() <= Date.now()) {
    throw new AppError('This trip has already finished.', 409);
  }

  if (body.action === 'cancel') {
    await repo.cancelTrip(id);
  } else if (body.action === 'delay') {
    const minutes = Number(body.minutes);
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > MAX_DELAY_MINUTES) {
      throw new AppError(`Delay must be 1 to ${MAX_DELAY_MINUTES} minutes.`, 400);
    }
    try {
      await repo.delayTrip(id, minutes);
    } catch (err) {
      if (err.code === '23P01') {
        throw new AppError(
          err.constraint === 'rounds_bus_no_overlap'
            ? `A ${minutes}-minute delay would overlap this bus's next trip. Cancel the trip or delay it less.`
            : `A ${minutes}-minute delay would bring this trip within ${MIN_GAP_MINUTES} minutes of the next bus going the same way. Cancel the trip or delay it less.`,
          409
        );
      }
      throw err;
    }
  } else {
    throw new AppError('Action must be "delay" or "cancel".', 400);
  }

  return shapeTrip(await repo.findTrip(providerId, id));
}
