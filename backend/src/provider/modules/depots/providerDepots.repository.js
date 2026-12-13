// modules/provider-depots/providerDepots.repository.js — a provider's own depots
import pool from '../../../shared/config/db.js';

const SELECT_DEPOT = `
  SELECT d.depot_id, d.provider_id, d.depot_name, d.address, d.latitude AS lat, d.longitude AS lng,
         d.capacity, d.is_active, d.created_at,
         (SELECT count(*)::int FROM buses b WHERE b.home_depot_id = d.depot_id AND b.status <> 'retired') AS bus_count
  FROM depots d
`;

export async function findDepotsByProvider(providerId) {
  const result = await pool.query(
    `${SELECT_DEPOT} WHERE d.provider_id = $1 ORDER BY d.is_active DESC, d.depot_name;`,
    [providerId]
  );
  return result.rows;
}

export async function findDepot(providerId, depotId) {
  const result = await pool.query(
    `${SELECT_DEPOT} WHERE d.provider_id = $1 AND d.depot_id = $2;`,
    [providerId, depotId]
  );
  return result.rows[0] || null;
}

export async function createDepot(providerId, d) {
  const result = await pool.query(`
    INSERT INTO depots (provider_id, depot_name, address, latitude, longitude, capacity)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING depot_id;
  `, [providerId, d.depot_name, d.address, d.lat, d.lng, d.capacity]);
  return result.rows[0].depot_id;
}

export async function updateDepot(providerId, depotId, d) {
  await pool.query(`
    UPDATE depots SET depot_name = $3, address = $4, latitude = $5, longitude = $6, capacity = $7, is_active = $8
    WHERE provider_id = $1 AND depot_id = $2;
  `, [providerId, depotId, d.depot_name, d.address, d.lat, d.lng, d.capacity, d.is_active]);
}

export async function deleteDepot(providerId, depotId) {
  await pool.query('DELETE FROM depots WHERE provider_id = $1 AND depot_id = $2;', [providerId, depotId]);
}
