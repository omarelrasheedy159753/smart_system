// admin/providers/providers.repository.js — SQL for the admin providers directory
import pool from '../../config/db.js';

const ON_TIME = "b.status = 'completed' AND b.updated_at <= sl.end_time + interval '30 minutes'";

export const PROVIDER_STATS_SQL = `
  WITH svc AS (
    SELECT ps.provider_id,
           array_agg(DISTINCT s.category ORDER BY s.category) AS categories,
           count(*) FILTER (WHERE ps.status = 'active')::int AS active_services,
           count(*)::int AS services
    FROM provider_services ps JOIN services s ON s.service_id = ps.service_id
    GROUP BY ps.provider_id
  ), bk AS (
    SELECT ps.provider_id,
           count(*)::int AS bookings,
           count(*) FILTER (WHERE b.status = 'completed')::int AS completed,
           count(*) FILTER (WHERE b.status IN ('pending', 'confirmed', 'in_progress'))::int AS open_bookings,
           count(*) FILTER (WHERE ${ON_TIME})::int AS on_time,
           round(avg(b.rating)::numeric, 1)::float AS rating,
           count(b.rating)::int AS ratings
    FROM service_bookings b
    JOIN service_slots sl ON sl.slot_id = b.slot_id
    JOIN provider_services ps ON ps.provider_service_id = sl.provider_service_id
    GROUP BY ps.provider_id
  ), tr AS (
    SELECT r.provider_id,
           count(DISTINCT r.route_id) FILTER (WHERE r.is_active)::int AS routes,
           count(ro.round_id) FILTER (WHERE ro.trip_type = 'passenger' AND ro.date_time_end < NOW())::int AS trips_done
    FROM routes r LEFT JOIN rounds ro ON ro.route_id = r.route_id
    GROUP BY r.provider_id
  ), fleet AS (
    SELECT provider_id, count(*)::int AS buses FROM buses GROUP BY provider_id
  ), staff AS (
    SELECT provider_id, count(*)::int AS employees FROM employees
    WHERE removed_at IS NULL AND account_status = 'active' GROUP BY provider_id
  )
  SELECT p.provider_id, p.organization_name, p.email,
         COALESCE(svc.categories, '{}') AS categories,
         COALESCE(svc.active_services, 0) AS active_services, COALESCE(svc.services, 0) AS services,
         COALESCE(bk.bookings, 0) AS bookings, COALESCE(bk.completed, 0) AS completed,
         COALESCE(bk.open_bookings, 0) AS open_bookings, COALESCE(bk.on_time, 0) AS on_time,
         bk.rating, COALESCE(bk.ratings, 0) AS ratings,
         COALESCE(tr.routes, 0) AS routes, COALESCE(tr.trips_done, 0) AS trips_done,
         COALESCE(fleet.buses, 0) AS buses, COALESCE(staff.employees, 0) AS employees
  FROM providers p
  LEFT JOIN svc ON svc.provider_id = p.provider_id
  LEFT JOIN bk ON bk.provider_id = p.provider_id
  LEFT JOIN tr ON tr.provider_id = p.provider_id
  LEFT JOIN fleet ON fleet.provider_id = p.provider_id
  LEFT JOIN staff ON staff.provider_id = p.provider_id`;

export async function listProviderStats() {
  const { rows } = await pool.query(`${PROVIDER_STATS_SQL} ORDER BY p.organization_name`);
  return rows;
}

export async function findProviderStats(id) {
  const { rows } = await pool.query(`${PROVIDER_STATS_SQL} WHERE p.provider_id = $1`, [id]);
  return rows[0] || null;
}

export async function listProviderServices(id) {
  const { rows } = await pool.query(`SELECT s.service_id, s.service_name, s.category, s.service_area, s.operating_hours, s.available_days,
                       ps.price, s.price_unit, ps.status
                FROM provider_services ps JOIN services s ON s.service_id = ps.service_id
                WHERE ps.provider_id = $1 ORDER BY s.service_name`, [id]);
  return rows;
}

export async function listRecentProviderBookings(id) {
  const { rows } = await pool.query(`SELECT b.booking_id, b.status, b.rating, b.created_at, sl.start_time, sl.end_time,
                       s.service_name, c.full_name AS citizen_name
                FROM service_bookings b
                JOIN service_slots sl ON sl.slot_id = b.slot_id
                JOIN provider_services ps ON ps.provider_service_id = sl.provider_service_id
                JOIN services s ON s.service_id = ps.service_id
                JOIN citizens c ON c.citizen_id = b.citizen_id
                WHERE ps.provider_id = $1 ORDER BY sl.start_time DESC LIMIT 10`, [id]);
  return rows;
}

export async function listProviderRoutes(id) {
  const { rows } = await pool.query(`SELECT r.route_id, r.route_name, r.is_active, r.frequency_minutes, r.service_start, r.service_end,
                       (SELECT count(*)::int FROM route_stops st WHERE st.route_id = r.route_id) AS stops,
                       (SELECT count(*)::int FROM route_buses rb WHERE rb.route_id = r.route_id) AS buses
                FROM routes r WHERE r.provider_id = $1 ORDER BY r.route_name`, [id]);
  return rows;
}

export async function countCompletedThisMonth(id) {
  const { rows } = await pool.query(`SELECT count(*) FILTER (WHERE b.status = 'completed' AND b.updated_at >= date_trunc('month', NOW()))::int AS completed_this_month
                FROM service_bookings b
                JOIN service_slots sl ON sl.slot_id = b.slot_id
                JOIN provider_services ps ON ps.provider_service_id = sl.provider_service_id
                WHERE ps.provider_id = $1`, [id]);
  return rows[0].completed_this_month;
}

export async function findProviderByEmail(email) {
  const { rows } = await pool.query(
    `SELECT provider_id, organization_name, email
     FROM providers
     WHERE LOWER(email) = LOWER($1)
     LIMIT 1`,
    [email]
  );

  return rows[0] || null;
}

export async function createProvider({
  organization_name,
  email,
  password_hash,
}) {
  const { rows } = await pool.query(
    `INSERT INTO providers (
       organization_name,
       email,
       password_hash
     )
     VALUES ($1, $2, $3)
     RETURNING
       provider_id,
       organization_name,
       email,
       profile_settings`,
    [organization_name, email, password_hash]
  );

  return rows[0];
}
