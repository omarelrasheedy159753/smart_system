// modules/provider-buses/providerBuses.repository.js
// Every query is limited to the signed-in provider's own buses.
import pool from '../../../shared/config/db.js';

// Each bus with the trip it is on right now (if any)
const SELECT_BUS = `
  SELECT
    b.bus_id, b.provider_id, b.license_plate, b.capacity, b.status,
    b.home_depot_id, d.depot_name AS home_depot_name,
    t.round_id   AS current_round_id,
    t.status     AS current_trip_status,
    t.route_id   AS current_route_id,
    r.route_name AS current_route_name,
    (SELECT count(*)::int FROM rounds u
      WHERE u.bus_id = b.bus_id AND u.status <> 'cancelled' AND u.date_time_end > NOW()) AS upcoming_trips
  FROM buses b
  LEFT JOIN LATERAL (
    SELECT * FROM rounds x
    WHERE x.bus_id = b.bus_id
      AND x.status IN ('scheduled', 'delayed')
      AND x.date_time_start <= NOW() AND x.date_time_end > NOW()
    ORDER BY x.date_time_start DESC
    LIMIT 1
  ) t ON TRUE
  LEFT JOIN routes r ON r.route_id = t.route_id
  LEFT JOIN depots d ON d.depot_id = b.home_depot_id
`;

export async function findBusesByProvider(providerId) {
  const result = await pool.query(
    `${SELECT_BUS} WHERE b.provider_id = $1 ORDER BY b.bus_id;`,
    [providerId]
  );
  return result.rows;
}

export async function findBusById(providerId, busId) {
  const result = await pool.query(
    `${SELECT_BUS} WHERE b.provider_id = $1 AND b.bus_id = $2;`,
    [providerId, busId]
  );
  return result.rows[0] || null;
}

export async function createBus(providerId, { license_plate, capacity, status, home_depot_id }) {
  const result = await pool.query(`
    INSERT INTO buses (provider_id, license_plate, capacity, status, home_depot_id)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING bus_id;
  `, [providerId, license_plate, capacity, status, home_depot_id]);
  return result.rows[0].bus_id;
}

export async function updateBus(providerId, busId, { license_plate, capacity, status, home_depot_id }) {
  const result = await pool.query(`
    UPDATE buses SET license_plate = $3, capacity = $4, status = $5, home_depot_id = $6
    WHERE provider_id = $1 AND bus_id = $2
    RETURNING bus_id;
  `, [providerId, busId, license_plate, capacity, status, home_depot_id]);
  return result.rows[0]?.bus_id ?? null;
}

// The provider's depot, with how many (non-retired) buses use it
export async function findDepotForProvider(providerId, depotId) {
  const result = await pool.query(`
    SELECT d.depot_id, d.depot_name, d.capacity, d.is_active,
      (SELECT count(*)::int FROM buses b WHERE b.home_depot_id = d.depot_id AND b.status <> 'retired') AS bus_count
    FROM depots d WHERE d.provider_id = $1 AND d.depot_id = $2;
  `, [providerId, depotId]);
  return result.rows[0] || null;
}

// Trips the bus has ever had (kept as history, so the bus cannot be deleted)
export async function countTrips(busId) {
  const result = await pool.query('SELECT count(*)::int AS n FROM rounds WHERE bus_id = $1;', [busId]);
  return result.rows[0].n;
}

export async function deleteBus(providerId, busId) {
  const result = await pool.query(
    'DELETE FROM buses WHERE provider_id = $1 AND bus_id = $2 RETURNING bus_id;',
    [providerId, busId]
  );
  return result.rowCount > 0;
}
