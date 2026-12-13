// modules/transportation/transportation.repository.js — SQL for routes, path points and stops
import pool from '../../../shared/config/db.js';

// Citizens only see routes that are in service
// The route's station (depot) comes along so citizens can see where buses rest
const ROUTE_COLUMNS = `
  r.route_id, r.route_name, r.trip_minutes, r.frequency_minutes, r.service_days, r.rest_minutes,
  to_char(r.service_start, 'HH24:MI') AS service_start,
  to_char(r.service_end, 'HH24:MI')   AS service_end,
  d.depot_id, d.depot_name, d.latitude AS depot_lat, d.longitude AS depot_lng,
  -- The route's buses, so maps can show buses parked at the station between trips
  COALESCE((SELECT array_agg(rb.bus_id ORDER BY rb.bus_id) FROM route_buses rb
            JOIN buses b ON b.bus_id = rb.bus_id AND b.status = 'available'
            WHERE rb.route_id = r.route_id), '{}') AS bus_ids
`;
const ROUTE_FROM = 'routes r LEFT JOIN depots d ON d.depot_id = r.depot_id AND d.is_active';

export async function findAllRoutes() {
  const result = await pool.query(`
    SELECT ${ROUTE_COLUMNS}
    FROM ${ROUTE_FROM}
    WHERE r.is_active
    -- Routes with buses scheduled come first
    ORDER BY (r.frequency_minutes IS NULL), r.route_id;
  `);
  return result.rows;
}

export async function findRouteById(routeId) {
  const result = await pool.query(
    `SELECT ${ROUTE_COLUMNS} FROM ${ROUTE_FROM} WHERE r.route_id = $1 AND r.is_active;`,
    [routeId]
  );
  return result.rows[0] || null;
}

// Station drive paths (station -> first stop, last stop -> station)
export async function findDepotPaths(routeIds = null) {
  const result = await pool.query(`
    SELECT route_id, path_kind, point_order, latitude, longitude
    FROM route_points
    WHERE path_kind IN ('depot_out', 'depot_in') AND ($1::int[] IS NULL OR route_id = ANY($1::int[]))
    ORDER BY route_id, path_kind, point_order;
  `, [routeIds]);
  return result.rows;
}

// Trips running now or starting in the next `hours` hours, on active routes
export async function findLiveTrips(hours = 6) {
  const result = await pool.query(`
    SELECT t.round_id, t.route_id, t.bus_id, b.license_plate, b.capacity,
           t.direction, t.trip_type, t.status, t.date_time_start, t.date_time_end
    FROM rounds t
    JOIN routes r ON r.route_id = t.route_id AND r.is_active
    JOIN buses b  ON b.bus_id = t.bus_id
    WHERE t.status IN ('scheduled', 'delayed')
      AND t.date_time_end > NOW()
      AND t.date_time_start < NOW() + make_interval(hours => $1)
    ORDER BY t.date_time_start;
  `, [hours]);
  return result.rows;
}

// Path points for the given routes (or every route when routeIds is null)
export async function findPoints(routeIds = null) {
  const result = await pool.query(`
    SELECT route_id, point_order, latitude, longitude, path_kind
    FROM route_points
    WHERE path_kind = 'forward' AND ($1::int[] IS NULL OR route_id = ANY($1::int[]))
    ORDER BY route_id, point_order;
  `, [routeIds]);
  return result.rows;
}

// Stops for the given routes (or every route when routeIds is null)
export async function findStops(routeIds = null) {
  const result = await pool.query(`
    SELECT stop_id, route_id, stop_name, stop_order, latitude, longitude,
           twin_latitude, twin_longitude
    FROM route_stops
    WHERE $1::int[] IS NULL OR route_id = ANY($1::int[])
    ORDER BY route_id, stop_order;
  `, [routeIds]);
  return result.rows;
}
