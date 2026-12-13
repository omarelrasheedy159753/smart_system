// modules/provider-services/providerServices.repository.js
// Every query is limited to the signed-in provider's own services.
import pool from '../../../shared/config/db.js';

// Prices and status belong to a provider's offering, not the shared service row.
const COLUMNS = `
  s.service_id, ps.provider_id, s.service_name, s.description, s.category, s.service_area,
  ps.price, s.price_unit, s.available_days, s.operating_hours,
  (ps.status = 'active') AS is_active, s.created_at, s.updated_at
`;

const FROM_SERVICES = `services s
  JOIN provider_services ps ON ps.service_id = s.service_id`;

export async function findServicesByProvider(providerId) {
  const result = await pool.query(
    `SELECT ${COLUMNS} FROM ${FROM_SERVICES}
     WHERE ps.provider_id = $1 ORDER BY s.created_at DESC, s.service_id DESC;`,
    [providerId]
  );
  return result.rows;
}

export async function findServiceById(providerId, serviceId) {
  const result = await pool.query(
    `SELECT ${COLUMNS} FROM ${FROM_SERVICES}
     WHERE ps.provider_id = $1 AND s.service_id = $2;`,
    [providerId, serviceId]
  );
  return result.rows[0] || null;
}

export async function createService(providerId, s) {
  // Create both rows in one statement so a failed offering leaves no orphan service.
  const result = await pool.query(`
    WITH new_service AS (
      INSERT INTO services
        (service_name, description, category, service_area,
         price_unit, available_days, operating_hours)
      VALUES ($2, $3, $4, $5, $7, $8, $9)
      RETURNING *
    ), new_offering AS (
      INSERT INTO provider_services (provider_id, service_id, price, status)
      SELECT $1, service_id, $6, CASE WHEN $10 THEN 'active' ELSE 'inactive' END
      FROM new_service
      RETURNING *
    )
    SELECT ${COLUMNS} FROM new_service s
    JOIN new_offering ps ON ps.service_id = s.service_id;
  `, [providerId, s.service_name, s.description, s.category, s.service_area,
    s.price, s.price_unit, s.available_days, s.operating_hours, s.is_active]);
  return result.rows[0];
}

export async function updateService(providerId, serviceId, s) {
  const result = await pool.query(`
    WITH updated_service AS (
      UPDATE services s SET
        service_name = $3, description = $4, category = $5, service_area = $6,
        price_unit = $8, available_days = $9, operating_hours = $10, updated_at = NOW()
      FROM provider_services ps
      WHERE ps.provider_id = $1 AND ps.service_id = $2 AND s.service_id = ps.service_id
      RETURNING s.*
    ), updated_offering AS (
      UPDATE provider_services ps SET
        price = $7, status = CASE WHEN $11 THEN 'active' ELSE 'inactive' END
      FROM updated_service s
      WHERE ps.provider_id = $1 AND ps.service_id = s.service_id
      RETURNING ps.*
    )
    SELECT ${COLUMNS} FROM updated_service s
    JOIN updated_offering ps ON ps.service_id = s.service_id;
  `, [providerId, serviceId, s.service_name, s.description, s.category, s.service_area,
    s.price, s.price_unit, s.available_days, s.operating_hours, s.is_active]);
  return result.rows[0] || null;
}

export async function setServiceActive(providerId, serviceId, isActive) {
  const result = await pool.query(`
    WITH updated_offering AS (
      UPDATE provider_services SET status = CASE WHEN $3 THEN 'active' ELSE 'inactive' END
      WHERE provider_id = $1 AND service_id = $2
      RETURNING *
    ), updated_service AS (
      UPDATE services s SET updated_at = NOW()
      FROM updated_offering ps WHERE s.service_id = ps.service_id
      RETURNING s.*
    )
    SELECT ${COLUMNS} FROM updated_service s
    JOIN updated_offering ps ON ps.service_id = s.service_id;
  `, [providerId, serviceId, isActive]);
  return result.rows[0] || null;
}
