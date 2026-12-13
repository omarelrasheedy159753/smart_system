// modules/provider-rounds/providerRounds.repository.js — trips of a provider's routes
import pool from '../../../shared/config/db.js';

const TRIP_COLUMNS = `
  t.round_id, t.route_id, t.bus_id, b.license_plate, t.direction, t.trip_type, t.status,
  t.date_time_start, t.date_time_end
`;

// Trips of one route on one local day
export async function findTripsForDay(providerId, routeId, dayStartIso, dayEndIso) {
  const result = await pool.query(`
    SELECT ${TRIP_COLUMNS}
    FROM rounds t
    JOIN routes r ON r.route_id = t.route_id
    JOIN buses b  ON b.bus_id = t.bus_id
    WHERE r.provider_id = $1 AND t.route_id = $2
      AND t.date_time_start >= $3 AND t.date_time_start < $4
    ORDER BY t.date_time_start;
  `, [providerId, routeId, dayStartIso, dayEndIso]);
  return result.rows;
}

export async function findTrip(providerId, roundId) {
  const result = await pool.query(`
    SELECT ${TRIP_COLUMNS}
    FROM rounds t
    JOIN routes r ON r.route_id = t.route_id
    JOIN buses b  ON b.bus_id = t.bus_id
    WHERE r.provider_id = $1 AND t.round_id = $2;
  `, [providerId, roundId]);
  return result.rows[0] || null;
}

export async function routeBelongsTo(providerId, routeId) {
  const result = await pool.query('SELECT 1 FROM routes WHERE provider_id = $1 AND route_id = $2;', [providerId, routeId]);
  return result.rowCount > 0;
}

export async function delayTrip(roundId, minutes) {
  await pool.query(`
    UPDATE rounds SET
      date_time_start = date_time_start + make_interval(mins => $2),
      date_time_end   = date_time_end   + make_interval(mins => $2),
      status = 'delayed'
    WHERE round_id = $1;
  `, [roundId, minutes]);
}

export async function cancelTrip(roundId) {
  await pool.query("UPDATE rounds SET status = 'cancelled' WHERE round_id = $1;", [roundId]);
}
