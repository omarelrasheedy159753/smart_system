// utils/tripTopUp.js — keeps 7 days of trips ahead for every scheduled route.
// Runs when the server starts and then every hour.
import pool from '../../shared/config/db.js';
import {
  planTrips, planDates, parseTime, localDate,
  LAYOVER_MINUTES, MIN_GAP_MINUTES, PLAN_DAYS, isDepotLoop,
} from './tripPlanner.js';

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;

async function topUpRoute(route, nowMs) {
  const buses = (await pool.query(`
    SELECT rb.bus_id FROM route_buses rb JOIN buses b ON b.bus_id = rb.bus_id
    WHERE rb.route_id = $1 AND b.status = 'available' ORDER BY rb.bus_id;
  `, [route.route_id])).rows.map((r) => r.bus_id);
  if (!buses.length) return 0;

  const last = (await pool.query(`
    SELECT max(date_time_start) AS start FROM rounds
    WHERE route_id = $1 AND status <> 'cancelled';
  `, [route.route_id])).rows[0].start;

  // Days after the last planned day, up to 7 days from today
  const horizon = planDates(nowMs, PLAN_DAYS);
  const lastDate = last ? localDate(new Date(last).getTime()) : null;
  const dates = lastDate ? horizon.filter((d) => d > lastDate) : horizon;
  if (!dates.length) return 0;

  // Each bus continues from its last trip (any route)
  const rest = route.rest_minutes || LAYOVER_MINUTES;
  const loop = isDepotLoop({ depotOutMinutes: route.depot_out_minutes, depotInMinutes: route.depot_in_minutes });
  const busState = {};
  const lastTrips = (await pool.query(`
    SELECT DISTINCT ON (bus_id) bus_id, date_time_end, direction, trip_type FROM rounds
    WHERE bus_id = ANY($1::int[]) AND status <> 'cancelled'
    ORDER BY bus_id, date_time_start DESC;
  `, [buses])).rows;
  for (const row of lastTrips) {
    // Station loop: after a passenger trip the bus still drives back to the station
    const driveBack = loop && row.trip_type === 'passenger' ? (route.depot_in_minutes || 0) : 0;
    busState[row.bus_id] = {
      freeAt: new Date(row.date_time_end).getTime() + (driveBack + rest) * MINUTE_MS,
      nextDirection: row.direction === 'forward' ? 'backward' : 'forward',
    };
  }

  const fromMs = Math.max(nowMs + MINUTE_MS, last ? new Date(last).getTime() + MIN_GAP_MINUTES * MINUTE_MS : -Infinity);
  const { trips, error } = planTrips({
    schedule: {
      serviceStart: parseTime(route.service_start),
      serviceEnd: parseTime(route.service_end),
      frequency: route.frequency_minutes,
      days: route.service_days,
      tripMin: route.trip_minutes,
      restMinutes: rest,
      depotOutMinutes: route.depot_out_minutes || 0,
      depotInMinutes: route.depot_in_minutes || 0,
    },
    busIds: buses,
    fromMs,
    dates,
    busState,
  });
  if (error || !trips.length) return 0;

  const result = await pool.query(`
    INSERT INTO rounds (bus_id, route_id, date_time_start, date_time_end, status, direction, trip_type)
    SELECT t.bus_id, $1, t.start_at, t.end_at, 'scheduled', t.direction, t.trip_type
    FROM unnest($2::int[], $3::timestamptz[], $4::timestamptz[], $5::text[], $6::text[]) AS t(bus_id, start_at, end_at, direction, trip_type);
  `, [
    route.route_id,
    trips.map((t) => t.bus_id),
    trips.map((t) => new Date(t.start_ms).toISOString()),
    trips.map((t) => new Date(t.end_ms).toISOString()),
    trips.map((t) => t.direction),
    trips.map((t) => t.trip_type || 'passenger'),
  ]);
  return result.rowCount;
}

export async function topUpAllRoutes(nowMs = Date.now()) {
  const routes = (await pool.query(`
    SELECT route_id, route_name, frequency_minutes, service_days, trip_minutes, rest_minutes,
           depot_out_minutes, depot_in_minutes,
           to_char(service_start, 'HH24:MI') AS service_start,
           to_char(service_end, 'HH24:MI')   AS service_end
    FROM routes
    WHERE is_active AND frequency_minutes IS NOT NULL AND trip_minutes IS NOT NULL;
  `)).rows;

  let created = 0;
  for (const route of routes) {
    try {
      created += await topUpRoute(route, nowMs);
    } catch (err) {
      console.error(`Trip top-up failed for ${route.route_name}: ${err.message}`);
    }
  }
  return created;
}

export function startTripTopUp() {
  const run = () => topUpAllRoutes()
    .then((n) => { if (n) console.log(`🚌 Added ${n} upcoming trips (keeps ${PLAN_DAYS} days planned).`); })
    .catch((err) => console.error('Trip top-up failed:', err.message));
  run();
  return setInterval(run, HOUR_MS);
}
