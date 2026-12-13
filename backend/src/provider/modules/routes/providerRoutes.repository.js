// modules/provider-routes/providerRoutes.repository.js
// Routes, stops, paths, assigned buses and trips â€” always limited to one provider.
import pool from '../../../shared/config/db.js';

const ROUTE_COLUMNS = `
  r.route_id, r.route_name, r.is_active, r.provider_id, r.depot_id, r.rest_minutes,
  r.depot_out_minutes, r.depot_in_minutes,
  (SELECT d.depot_name FROM depots d WHERE d.depot_id = r.depot_id) AS depot_name,
  to_char(r.service_start, 'HH24:MI') AS service_start,
  to_char(r.service_end, 'HH24:MI')   AS service_end,
  r.frequency_minutes, r.service_days, r.trip_minutes
`;

export async function findRoutesByProvider(providerId) {
  const result = await pool.query(`
    SELECT ${ROUTE_COLUMNS},
      (SELECT count(*)::int FROM route_stops s WHERE s.route_id = r.route_id) AS stop_count,
      (SELECT stop_name FROM route_stops s WHERE s.route_id = r.route_id ORDER BY stop_order LIMIT 1) AS first_stop,
      (SELECT stop_name FROM route_stops s WHERE s.route_id = r.route_id ORDER BY stop_order DESC LIMIT 1) AS last_stop,
      (SELECT COALESCE(array_agg(rb.bus_id ORDER BY rb.bus_id), '{}') FROM route_buses rb WHERE rb.route_id = r.route_id) AS bus_ids,
      (SELECT min(t.date_time_start) FROM rounds t
        WHERE t.route_id = r.route_id AND t.status <> 'cancelled' AND t.date_time_start > NOW()) AS next_trip_at,
      EXISTS (SELECT 1 FROM rounds t
        WHERE t.route_id = r.route_id AND t.status = 'delayed' AND t.date_time_end > NOW()) AS has_delay
    FROM routes r
    WHERE r.provider_id = $1
    ORDER BY r.is_active DESC, r.route_name;
  `, [providerId]);
  return result.rows;
}

export async function findRoute(providerId, routeId, db = pool) {
  const result = await db.query(
    `SELECT ${ROUTE_COLUMNS} FROM routes r WHERE r.provider_id = $1 AND r.route_id = $2;`,
    [providerId, routeId]
  );
  return result.rows[0] || null;
}

export async function findStops(routeId) {
  const result = await pool.query(`
    SELECT stop_id, stop_name AS name, stop_order AS "order", latitude AS lat, longitude AS lng,
           twin_latitude AS twin_lat, twin_longitude AS twin_lng
    FROM route_stops WHERE route_id = $1 ORDER BY stop_order;
  `, [routeId]);
  return result.rows;
}

// Points of one path kind (forward, backward, depot_out, depot_in)
export async function findPoints(routeId, pathKind = 'forward') {
  const result = await pool.query(`
    SELECT latitude AS lat, longitude AS lng
    FROM route_points WHERE route_id = $1 AND path_kind = $2 ORDER BY point_order;
  `, [routeId, pathKind]);
  return result.rows;
}

// All paths of a route: { forward: [...], backward: [...], depot_out: [...], depot_in: [...] }
export async function findPaths(routeId) {
  const result = await pool.query(`
    SELECT latitude AS lat, longitude AS lng, path_kind
    FROM route_points WHERE route_id = $1 ORDER BY path_kind, point_order;
  `, [routeId]);
  const paths = { forward: [], backward: [], depot_out: [], depot_in: [] };
  for (const row of result.rows) {
    if (!paths[row.path_kind]) paths[row.path_kind] = [];
    paths[row.path_kind].push({ lat: row.lat, lng: row.lng });
  }
  return paths;
}

export async function findRouteBuses(routeId) {
  const result = await pool.query(`
    SELECT b.bus_id, b.license_plate, b.status, b.capacity
    FROM route_buses rb JOIN buses b ON b.bus_id = rb.bus_id
    WHERE rb.route_id = $1 ORDER BY b.bus_id;
  `, [routeId]);
  return result.rows;
}

export async function findBuses(providerId, busIds) {
  const result = await pool.query(`
    SELECT bus_id, license_plate, status FROM buses
    WHERE provider_id = $1 AND bus_id = ANY($2::int[]);
  `, [providerId, busIds]);
  return result.rows;
}

// Buses already running another route
export async function findBusesOnOtherRoutes(busIds, routeId) {
  const result = await pool.query(`
    SELECT rb.bus_id, r.route_name FROM route_buses rb JOIN routes r ON r.route_id = rb.route_id
    WHERE rb.bus_id = ANY($1::int[]) AND ($2::int IS NULL OR rb.route_id <> $2) AND r.is_active;
  `, [busIds, routeId]);
  return result.rows;
}

export async function routeNameTaken(providerId, name, exceptRouteId) {
  const result = await pool.query(`
    SELECT 1 FROM routes
    WHERE provider_id = $1 AND lower(route_name) = lower($2) AND ($3::int IS NULL OR route_id <> $3)
    LIMIT 1;
  `, [providerId, name, exceptRouteId]);
  return result.rowCount > 0;
}

// ---------- writes (run inside a transaction with `db`) ----------

export async function insertRoute(db, providerId, r) {
  const result = await db.query(`
    INSERT INTO routes (provider_id, route_name, is_active, service_start, service_end, frequency_minutes, service_days, trip_minutes, depot_id, rest_minutes, depot_out_minutes, depot_in_minutes)
    VALUES ($1, $2, TRUE, $3, $4, $5, $6, $7, $8, $9, $10, $11)
    RETURNING route_id;
  `, [providerId, r.route_name, r.service_start, r.service_end, r.frequency_minutes, r.service_days, r.trip_minutes, r.depot_id, r.rest_minutes, r.depot_out_minutes, r.depot_in_minutes]);
  return result.rows[0].route_id;
}

export async function updateRoute(db, providerId, routeId, r) {
  await db.query(`
    UPDATE routes SET route_name = $3, service_start = $4, service_end = $5,
      frequency_minutes = $6, service_days = $7, trip_minutes = $8, depot_id = $9, rest_minutes = $10,
      depot_out_minutes = $11, depot_in_minutes = $12
    WHERE provider_id = $1 AND route_id = $2;
  `, [providerId, routeId, r.route_name, r.service_start, r.service_end, r.frequency_minutes, r.service_days, r.trip_minutes, r.depot_id, r.rest_minutes, r.depot_out_minutes ?? 0, r.depot_in_minutes ?? 0]);
}

export async function replaceStops(db, routeId, stops) {
  await db.query('DELETE FROM route_stops WHERE route_id = $1;', [routeId]);
  await db.query(`
    INSERT INTO route_stops (route_id, stop_name, stop_order, latitude, longitude, twin_latitude, twin_longitude)
    SELECT $1, s.name, s.ord, s.lat, s.lng, s.tlat, s.tlng
    FROM unnest($2::text[], $3::int[], $4::float8[], $5::float8[], $6::float8[], $7::float8[]) AS s(name, ord, lat, lng, tlat, tlng);
  `, [routeId, stops.map((s) => s.name), stops.map((_, i) => i + 1), stops.map((s) => s.lat), stops.map((s) => s.lng), stops.map((s) => s.twin_lat ?? s.lat), stops.map((s) => s.twin_lng ?? s.lng)]);
}

export async function replacePoints(db, routeId, points, pathKind = 'forward') {
  await db.query('DELETE FROM route_points WHERE route_id = $1 AND path_kind = $2;', [routeId, pathKind]);
  await db.query(`
    INSERT INTO route_points (route_id, point_order, latitude, longitude, path_kind)
    SELECT $1, p.ord, p.lat, p.lng, $5
    FROM unnest($2::int[], $3::float8[], $4::float8[]) AS p(ord, lat, lng);
  `, [routeId, points.map((_, i) => i + 1), points.map((p) => p.lat), points.map((p) => p.lng), pathKind]);
}

export async function replaceRouteBuses(db, routeId, busIds) {
  await db.query('DELETE FROM route_buses WHERE route_id = $1;', [routeId]);
  if (busIds.length) {
    await db.query(
      'INSERT INTO route_buses (route_id, bus_id) SELECT $1, unnest($2::int[]);',
      [routeId, busIds]
    );
  }
}

// Remove trips of this route that have not started yet — except the rest of a loop a bus
// is driving right now (a running "leave the station" drive keeps its passenger trip and
// the drive back), so no bus is left half-way with nothing to do.
export async function deleteFutureTrips(db, routeId) {
  await db.query(`
    WITH running AS (
      SELECT bus_id, date_time_end FROM rounds
      WHERE route_id = $1 AND status <> 'cancelled' AND date_time_start <= NOW() AND date_time_end > NOW()
    ), keep1 AS (
      SELECT r.round_id, r.bus_id, r.date_time_end FROM rounds r
      JOIN running x ON x.bus_id = r.bus_id AND r.date_time_start = x.date_time_end
      WHERE r.route_id = $1 AND r.status <> 'cancelled'
    ), keep2 AS (
      SELECT r.round_id FROM rounds r
      JOIN keep1 k ON k.bus_id = r.bus_id AND r.date_time_start = k.date_time_end
      WHERE r.route_id = $1 AND r.status <> 'cancelled' AND r.trip_type = 'depot_in'
    )
    DELETE FROM rounds
    WHERE route_id = $1 AND date_time_start > NOW() AND status IN ('scheduled', 'delayed')
      AND round_id NOT IN (SELECT round_id FROM keep1 UNION SELECT round_id FROM keep2);
  `, [routeId]);
}

// Passenger departures of this route still planned after now (kept by deleteFutureTrips)
export async function futurePassengerStarts(db, routeId) {
  const { rows } = await db.query(`
    SELECT date_time_start FROM rounds
    WHERE route_id = $1 AND status <> 'cancelled' AND trip_type = 'passenger' AND date_time_start > NOW()
  `, [routeId]);
  return rows.map((r) => new Date(r.date_time_start).getTime());
}

export async function cancelFutureTrips(db, routeId) {
  await db.query(`
    UPDATE rounds SET status = 'cancelled'
    WHERE route_id = $1 AND date_time_start > NOW() AND status IN ('scheduled', 'delayed');
  `, [routeId]);
}

// Latest trip of this route that has already started (new trips keep 10 min after it)
export async function latestStartedTripStart(db, routeId) {
  const result = await db.query(`
    SELECT max(date_time_start) AS start FROM rounds
    WHERE route_id = $1 AND status <> 'cancelled' AND date_time_start <= NOW();
  `, [routeId]);
  return result.rows[0].start;
}

// Where each bus is in its work: busy until its trip ends, and its next direction.
// Counts trips that have started plus this route's trips kept by deleteFutureTrips.
export async function busStates(db, busIds, routeId = null) {
  const result = await db.query(`
    SELECT DISTINCT ON (bus_id) bus_id, date_time_end, direction, trip_type
    FROM rounds
    WHERE bus_id = ANY($1::int[]) AND status <> 'cancelled'
      AND (date_time_start <= NOW() OR route_id = $2)
    ORDER BY bus_id, date_time_start DESC;
  `, [busIds, routeId]);
  return result.rows;
}

export async function insertTrips(db, routeId, trips) {
  if (!trips.length) return 0;
  const result = await db.query(`
    INSERT INTO rounds (bus_id, route_id, date_time_start, date_time_end, status, direction, trip_type)
    SELECT t.bus_id, $1, t.start_at, t.end_at, 'scheduled', t.direction, t.trip_type
    FROM unnest($2::int[], $3::timestamptz[], $4::timestamptz[], $5::text[], $6::text[]) AS t(bus_id, start_at, end_at, direction, trip_type);
  `, [
    routeId,
    trips.map((t) => t.bus_id),
    trips.map((t) => new Date(t.start_ms).toISOString()),
    trips.map((t) => new Date(t.end_ms).toISOString()),
    trips.map((t) => t.direction),
    trips.map((t) => t.trip_type || 'passenger'),
  ]);
  return result.rowCount;
}

export async function setActive(db, providerId, routeId, isActive) {
  await db.query(
    'UPDATE routes SET is_active = $3 WHERE provider_id = $1 AND route_id = $2;',
    [providerId, routeId, isActive]
  );
}

export function getClient() {
  return pool.connect();
}
