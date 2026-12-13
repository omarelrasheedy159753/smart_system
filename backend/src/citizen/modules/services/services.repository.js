// modules/services/services.repository.js — services citizens can browse
// Only ACTIVE services are ever returned to citizens.
import pool from '../../../shared/config/db.js';

// Rating = average of citizens' booking ratings for that service
const SELECT_SERVICE = `
  SELECT
    s.service_id, s.service_name, s.description, s.category, s.service_area,
    ps.provider_service_id, ps.price, s.price_unit, s.available_days, s.operating_hours, s.created_at,
    p.provider_id, p.organization_name AS provider_name,
    ROUND(AVG(b.rating)::numeric, 1) AS rating,
    COUNT(b.rating)::int AS review_count
  FROM services s
  JOIN provider_services ps ON ps.service_id = s.service_id
  JOIN providers p ON p.provider_id = ps.provider_id
  LEFT JOIN service_slots slots ON slots.provider_service_id = ps.provider_service_id
  LEFT JOIN service_bookings b ON b.slot_id = slots.slot_id
`;

const GROUP = 'GROUP BY s.service_id, p.provider_id, ps.provider_service_id';

export async function findActiveServices() {
  const result = await pool.query(`
    ${SELECT_SERVICE}
    WHERE ps.status = 'active'
    ${GROUP}
    ORDER BY s.created_at DESC, s.service_id DESC;
  `);
  return result.rows;
}

export async function findActiveServiceById(serviceId, providerId = null) {
  const result = await pool.query(`
    ${SELECT_SERVICE}
    WHERE ps.status = 'active' AND s.service_id = $1
      AND ($2::integer IS NULL OR ps.provider_id = $2)
    ${GROUP} ORDER BY ps.provider_service_id LIMIT 1;
  `, [serviceId, providerId]);
  return result.rows[0] || null;
}

export async function findOtherActiveServices(providerId, exceptServiceId) {
  const result = await pool.query(`
    ${SELECT_SERVICE}
    WHERE ps.status = 'active' AND ps.provider_id = $1 AND s.service_id <> $2
    ${GROUP}
    ORDER BY s.service_name;
  `, [providerId, exceptServiceId]);
  return result.rows;
}
