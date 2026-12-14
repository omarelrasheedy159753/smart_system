// admin/transport/transport.repository.js — SQL for the admin transport overview
import pool from '../../config/db.js';

const TZ = 'Africa/Cairo';

export async function listRoutesOverview() {
  const { rows } = await pool.query(`
      SELECT r.route_id, r.route_name, r.is_active, r.frequency_minutes, r.service_start, r.service_end, r.trip_minutes,
             p.provider_id, p.organization_name AS provider_name, d.depot_name,
             (SELECT count(*)::int FROM route_stops st WHERE st.route_id = r.route_id) AS stops,
             (SELECT string_agg(st.stop_name, ' → ' ORDER BY st.stop_order) FROM route_stops st WHERE st.route_id = r.route_id) AS stop_names,
             (SELECT count(*)::int FROM route_buses rb WHERE rb.route_id = r.route_id) AS buses,
             today.trips_today, today.trips_done, today.delayed_today, today.running_now, today.next_departure
      FROM routes r
      JOIN providers p ON p.provider_id = r.provider_id
      LEFT JOIN depots d ON d.depot_id = r.depot_id
      LEFT JOIN LATERAL (
        SELECT count(*) FILTER (WHERE ro.trip_type = 'passenger' AND ro.status <> 'cancelled')::int AS trips_today,
               count(*) FILTER (WHERE ro.trip_type = 'passenger' AND ro.status <> 'cancelled' AND ro.date_time_end < NOW())::int AS trips_done,
               count(*) FILTER (WHERE ro.status = 'delayed')::int AS delayed_today,
               count(*) FILTER (WHERE ro.status <> 'cancelled' AND ro.date_time_start <= NOW() AND ro.date_time_end > NOW())::int AS running_now,
               min(ro.date_time_start) FILTER (WHERE ro.trip_type = 'passenger' AND ro.status <> 'cancelled' AND ro.date_time_start > NOW()) AS next_departure
        FROM rounds ro
        WHERE ro.route_id = r.route_id
          AND (ro.date_time_start AT TIME ZONE '${TZ}')::date = (NOW() AT TIME ZONE '${TZ}')::date
      ) today ON TRUE
      ORDER BY r.route_name`);
  return rows;
}

export async function getFleetSummary() {
  const { rows } = await pool.query(`
      SELECT count(*) FILTER (WHERE b.status <> 'retired')::int AS total,
             count(*) FILTER (WHERE EXISTS (SELECT 1 FROM route_buses rb WHERE rb.bus_id = b.bus_id))::int AS assigned,
             count(*) FILTER (WHERE EXISTS (SELECT 1 FROM rounds ro WHERE ro.bus_id = b.bus_id AND ro.status <> 'cancelled'
               AND ro.date_time_start <= NOW() AND ro.date_time_end > NOW()))::int AS on_road,
             count(*) FILTER (WHERE b.status = 'maintenance')::int AS maintenance
      FROM buses b`);
  return rows[0];
}

export async function getTripsSummary() {
  const { rows } = await pool.query(`
      SELECT count(*) FILTER (WHERE trip_type = 'passenger' AND status <> 'cancelled')::int AS today,
             count(*) FILTER (WHERE trip_type = 'passenger' AND status <> 'cancelled' AND date_time_end < NOW())::int AS done,
             count(*) FILTER (WHERE status = 'delayed')::int AS delayed,
             count(DISTINCT route_id) FILTER (WHERE status = 'delayed')::int AS delayed_routes
      FROM rounds
      WHERE (date_time_start AT TIME ZONE '${TZ}')::date = (NOW() AT TIME ZONE '${TZ}')::date`);
  return rows[0];
}
