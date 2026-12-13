// modules/admin-data/adminData.routes.js — /api/admin/data
// Read-only city-wide views for the admin portal, straight from the database:
//   GET /citizens         citizen directory with account status and activity
//   GET /citizens/:id     one citizen: details, bookings, issues, messages
//   GET /providers        provider directory with jobs, rating, on-time rate
//   GET /providers/:id    one provider: contact, services, recent bookings, routes
//   GET /bookings         every service booking (Requests page)
//   GET /issues           every citizen-reported issue (City Issues page + map)
//   GET /transport        routes, fleet and today's trips (Transportation page)
import { Router } from 'express';
import pool from '../../../shared/config/db.js';
import { AppError } from '../../../shared/middleware/error.middleware.js';
import { authenticateAdmin } from '../../middleware/admin.middleware.js';
import * as transportation from '../../../citizen/modules/transportation/transportation.service.js';

const TZ = 'Africa/Cairo';
const router = Router();
router.use(authenticateAdmin);

const handle = (fn) => async (req, res, next) => {
  try { res.json({ success: true, ...(await fn(req)) }); } catch (err) { next(err); }
};

function parseId(value, label) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0 || id > 2147483647) throw new AppError(`${label} not found.`, 404);
  return id;
}

// A booking counts as on time when it was marked completed no later than 30 minutes after its slot ended
const ON_TIME = "b.status = 'completed' AND b.updated_at <= sl.end_time + interval '30 minutes'";

const PROVIDER_STATS = `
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

function shapeProvider(p) {
  const transport = p.routes > 0 || p.buses > 0;
  const kinds = [...(p.categories || []), ...(transport ? ['Transportation'] : [])];
  return {
    ...p,
    code: `PRV-${String(p.provider_id).padStart(3, '0')}`,
    category: kinds.length ? kinds.join(', ') : 'No services yet',
    is_transport: transport,
    has_services: p.services > 0,
    jobs: p.completed + p.trips_done,
    on_time_rate: p.completed ? Math.round((p.on_time / p.completed) * 100) : null,
    status: p.active_services > 0 || p.routes > 0 ? 'active' : 'inactive',
  };
}

router.get('/providers', handle(async () => {
  const { rows } = await pool.query(`${PROVIDER_STATS} ORDER BY p.organization_name`);
  const providers = rows.map(shapeProvider);
  const ratingSum = rows.reduce((s, p) => s + (p.rating || 0) * p.ratings, 0);
  const ratingCount = rows.reduce((s, p) => s + p.ratings, 0);
  const completed = rows.reduce((s, p) => s + p.completed, 0);
  const onTime = rows.reduce((s, p) => s + p.on_time, 0);
  return {
    providers,
    summary: {
      total: providers.length,
      active: providers.filter((p) => p.status === 'active').length,
      rating: ratingCount ? Math.round((ratingSum / ratingCount) * 10) / 10 : null,
      ratings: ratingCount,
      on_time_rate: completed ? Math.round((onTime / completed) * 100) : null,
    },
  };
}));

router.get('/providers/:id', handle(async (req) => {
  const id = parseId(req.params.id, 'Provider');
  const { rows } = await pool.query(`${PROVIDER_STATS} WHERE p.provider_id = $1`, [id]);
  if (!rows[0]) throw new AppError('Provider not found.', 404);
  const [services, bookings, routes, month] = await Promise.all([
    pool.query(`SELECT s.service_id, s.service_name, s.category, s.service_area, s.operating_hours, s.available_days,
                       ps.price, s.price_unit, ps.status
                FROM provider_services ps JOIN services s ON s.service_id = ps.service_id
                WHERE ps.provider_id = $1 ORDER BY s.service_name`, [id]),
    pool.query(`SELECT b.booking_id, b.status, b.rating, b.created_at, sl.start_time, sl.end_time,
                       s.service_name, c.full_name AS citizen_name
                FROM service_bookings b
                JOIN service_slots sl ON sl.slot_id = b.slot_id
                JOIN provider_services ps ON ps.provider_service_id = sl.provider_service_id
                JOIN services s ON s.service_id = ps.service_id
                JOIN citizens c ON c.citizen_id = b.citizen_id
                WHERE ps.provider_id = $1 ORDER BY sl.start_time DESC LIMIT 10`, [id]),
    pool.query(`SELECT r.route_id, r.route_name, r.is_active, r.frequency_minutes, r.service_start, r.service_end,
                       (SELECT count(*)::int FROM route_stops st WHERE st.route_id = r.route_id) AS stops,
                       (SELECT count(*)::int FROM route_buses rb WHERE rb.route_id = r.route_id) AS buses
                FROM routes r WHERE r.provider_id = $1 ORDER BY r.route_name`, [id]),
    pool.query(`SELECT count(*) FILTER (WHERE b.status = 'completed' AND b.updated_at >= date_trunc('month', NOW()))::int AS completed_this_month
                FROM service_bookings b
                JOIN service_slots sl ON sl.slot_id = b.slot_id
                JOIN provider_services ps ON ps.provider_service_id = sl.provider_service_id
                WHERE ps.provider_id = $1`, [id]),
  ]);
  return {
    provider: { ...shapeProvider(rows[0]), completed_this_month: month.rows[0].completed_this_month },
    services: services.rows,
    bookings: bookings.rows,
    routes: routes.rows,
  };
}));

// Activity = anything the citizen did: bookings, issue reports, messages they sent
const CITIZEN_ACTIVITY = `GREATEST(
    (SELECT max(b.created_at) FROM service_bookings b WHERE b.citizen_id = c.citizen_id),
    (SELECT max(i.created_at) FROM issues i WHERE i.citizen_id = c.citizen_id),
    (SELECT max(m.sent_at) FROM messages m JOIN conversations cv ON cv.conversation_id = m.conversation_id
      WHERE cv.citizen_id = c.citizen_id AND m.sender_role = 'citizen'))`;

const CITIZEN_SELECT = `
  SELECT c.citizen_id, c.full_name, c.email, c.phone, c.unit_number, c.national_id_number,
         c.account_status, c.created_at, c.reviewed_at, c.rejection_reason,
         a.full_name AS reviewed_by_name,
         (SELECT count(*)::int FROM service_bookings b WHERE b.citizen_id = c.citizen_id) AS bookings,
         (SELECT count(*)::int FROM issues i WHERE i.citizen_id = c.citizen_id) AS issues,
         (SELECT count(*)::int FROM complaints k WHERE k.citizen_id = c.citizen_id) AS complaints,
         EXISTS (SELECT 1 FROM citizen_documents d WHERE d.citizen_id = c.citizen_id AND d.document_type = 'national_id') AS has_id_document,
         ${CITIZEN_ACTIVITY} AS last_activity,
         COALESCE(${CITIZEN_ACTIVITY} >= NOW() - interval '7 days', FALSE) AS active_this_week
  FROM citizens c LEFT JOIN admins a ON a.admin_id = c.reviewed_by`;

router.get('/citizens', handle(async () => {
  const { rows } = await pool.query(`${CITIZEN_SELECT} ORDER BY c.created_at DESC, c.citizen_id DESC LIMIT 5000`);
  const count = (s) => rows.filter((c) => c.account_status === s).length;
  return {
    citizens: rows,
    counts: {
      all: rows.length,
      approved: count('approved'),
      pending: count('pending'),
      rejected: count('rejected'),
      active_week: rows.filter((c) => c.active_this_week).length,
    },
  };
}));

router.get('/citizens/:id', handle(async (req) => {
  const id = parseId(req.params.id, 'Citizen');
  const { rows } = await pool.query(`${CITIZEN_SELECT} WHERE c.citizen_id = $1`, [id]);
  if (!rows[0]) throw new AppError('Citizen not found.', 404);
  const [bookings, issues, complaints] = await Promise.all([
    pool.query(`SELECT b.booking_id, b.status, b.rating, sl.start_time, s.service_name, p.organization_name AS provider_name
                FROM service_bookings b
                JOIN service_slots sl ON sl.slot_id = b.slot_id
                JOIN provider_services ps ON ps.provider_service_id = sl.provider_service_id
                JOIN services s ON s.service_id = ps.service_id
                JOIN providers p ON p.provider_id = ps.provider_id
                WHERE b.citizen_id = $1 ORDER BY sl.start_time DESC LIMIT 20`, [id]),
    pool.query(`SELECT issue_id, title, issue_category AS category, status, location, created_at
                FROM issues WHERE citizen_id = $1 ORDER BY created_at DESC LIMIT 20`, [id]),
    pool.query(`SELECT k.complaint_id, COALESCE(k.subject, LEFT(k.description, 80)) AS subject, k.resolution_status AS status,
                       k.created_at, COALESCE(p.organization_name, 'City administration') AS recipient
                FROM complaints k LEFT JOIN providers p ON p.provider_id = k.provider_id
                WHERE k.citizen_id = $1 ORDER BY k.created_at DESC LIMIT 20`, [id]),
  ]);
  return { citizen: rows[0], bookings: bookings.rows, issues: issues.rows, complaints: complaints.rows };
}));

router.get('/bookings', handle(async () => {
  const { rows } = await pool.query(`
    SELECT b.booking_id, b.status, b.location, b.rating, b.notes, b.quoted_price, b.quoted_price_unit,
           b.created_at, b.updated_at, sl.start_time, sl.end_time,
           s.service_name, s.category, c.citizen_id, c.full_name AS citizen_name, c.email AS citizen_email,
           p.provider_id, p.organization_name AS provider_name,
           (sl.start_time AT TIME ZONE '${TZ}')::date = (NOW() AT TIME ZONE '${TZ}')::date AS is_today
    FROM service_bookings b
    JOIN service_slots sl ON sl.slot_id = b.slot_id
    JOIN provider_services ps ON ps.provider_service_id = sl.provider_service_id
    JOIN services s ON s.service_id = ps.service_id
    JOIN providers p ON p.provider_id = ps.provider_id
    JOIN citizens c ON c.citizen_id = b.citizen_id
    ORDER BY sl.start_time DESC, b.booking_id DESC
    LIMIT 2000`);
  const count = (s) => rows.filter((b) => b.status === s).length;
  return {
    bookings: rows,
    counts: {
      all: rows.length,
      pending: count('pending'),
      confirmed: count('confirmed'),
      in_progress: count('in_progress'),
      completed: count('completed'),
      cancelled: count('cancelled'),
      active: rows.filter((b) => ['pending', 'confirmed', 'in_progress'].includes(b.status)).length,
      today: rows.filter((b) => b.is_today && b.status !== 'cancelled').length,
    },
  };
}));

router.get('/issues', handle(async () => {
  const { rows } = await pool.query(`
    SELECT i.issue_id, i.title, i.description, i.issue_category AS category, i.issue_type, i.location,
           i.latitude, i.longitude, i.status, i.created_at, i.resolved_at, i.resolution_notes,
           c.full_name AS citizen_name, p.organization_name AS provider_name, e.full_name AS employee_name,
           task.priority, task.status AS task_status,
           (SELECT count(*)::int FROM issue_images im WHERE im.issue_id = i.issue_id) AS attachments
    FROM issues i
    JOIN citizens c ON c.citizen_id = i.citizen_id
    LEFT JOIN providers p ON p.provider_id = i.provider_id
    LEFT JOIN employees e ON e.employee_id = i.employee_id
    LEFT JOIN LATERAL (
      SELECT t.priority, t.status FROM employee_tasks t WHERE t.issue_id = i.issue_id
      ORDER BY t.task_id DESC LIMIT 1
    ) task ON TRUE
    ORDER BY i.created_at DESC
    LIMIT 2000`);
  const unresolved = rows.filter((i) => ['open', 'in_progress'].includes(i.status));
  const weekAgo = Date.now() - 7 * 24 * 3600 * 1000;
  const resolvedWeek = rows.filter((i) => i.resolved_at && new Date(i.resolved_at).getTime() >= weekAgo);
  const turnaround = resolvedWeek.length
    ? Math.round(resolvedWeek.reduce((s, i) => s + (new Date(i.resolved_at) - new Date(i.created_at)), 0) / resolvedWeek.length / 3600000)
    : null;
  return {
    issues: rows,
    counts: {
      unresolved: unresolved.length,
      high_priority: unresolved.filter((i) => ['high', 'urgent'].includes(i.priority)).length,
      in_progress: rows.filter((i) => i.status === 'in_progress').length,
      assigned: rows.filter((i) => i.status === 'in_progress' && (i.provider_name || i.employee_name)).length,
      open: rows.filter((i) => i.status === 'open').length,
      unassigned: rows.filter((i) => i.status === 'open' && !i.provider_name && !i.employee_name).length,
      resolved_week: resolvedWeek.length,
      avg_turnaround_hours: turnaround,
    },
  };
}));

router.get('/transport', handle(async () => {
  const [routes, fleet, trips] = await Promise.all([
    pool.query(`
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
        SELECT count(*) FILTER (WHERE ro.trip_type = 'passenger')::int AS trips_today,
               count(*) FILTER (WHERE ro.trip_type = 'passenger' AND ro.date_time_end < NOW())::int AS trips_done,
               count(*) FILTER (WHERE ro.status = 'delayed')::int AS delayed_today,
               count(*) FILTER (WHERE ro.date_time_start <= NOW() AND ro.date_time_end > NOW())::int AS running_now,
               min(ro.date_time_start) FILTER (WHERE ro.trip_type = 'passenger' AND ro.date_time_start > NOW()) AS next_departure
        FROM rounds ro
        WHERE ro.route_id = r.route_id
          AND (ro.date_time_start AT TIME ZONE '${TZ}')::date = (NOW() AT TIME ZONE '${TZ}')::date
      ) today ON TRUE
      ORDER BY r.route_name`),
    pool.query(`
      SELECT count(*) FILTER (WHERE b.status <> 'retired')::int AS total,
             count(*) FILTER (WHERE EXISTS (SELECT 1 FROM route_buses rb WHERE rb.bus_id = b.bus_id))::int AS assigned,
             count(*) FILTER (WHERE EXISTS (SELECT 1 FROM rounds ro WHERE ro.bus_id = b.bus_id
               AND ro.date_time_start <= NOW() AND ro.date_time_end > NOW()))::int AS on_road,
             count(*) FILTER (WHERE b.status = 'maintenance')::int AS maintenance
      FROM buses b`),
    pool.query(`
      SELECT count(*) FILTER (WHERE trip_type = 'passenger')::int AS today,
             count(*) FILTER (WHERE trip_type = 'passenger' AND date_time_end < NOW())::int AS done,
             count(*) FILTER (WHERE status = 'delayed')::int AS delayed,
             count(DISTINCT route_id) FILTER (WHERE status = 'delayed')::int AS delayed_routes
      FROM rounds
      WHERE (date_time_start AT TIME ZONE '${TZ}')::date = (NOW() AT TIME ZONE '${TZ}')::date`),
  ]);
  return { routes: routes.rows, fleet: fleet.rows[0], trips: trips.rows[0] };
}));

// Same route geometry and live trips the citizen map uses, for the admin's live map
router.get('/transit/routes', handle(async () => ({ routes: await transportation.getAllRoutes() })));
router.get('/transit/live', handle(() => transportation.getLiveTrips()));

export default router;
