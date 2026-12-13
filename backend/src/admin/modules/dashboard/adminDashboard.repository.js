import pool from '../../../shared/config/db.js';

// One statement gives every widget the same database snapshot. Day and month
// boundaries use Cairo time regardless of the database server's timezone.
export async function getDashboard(asOf = new Date(), db = pool) {
  const { rows } = await db.query(`
    WITH clock AS (
      SELECT $1::timestamptz AS as_of, $1::timestamptz AT TIME ZONE 'Africa/Cairo' AS local_now
    ), bounds AS (
      SELECT as_of,
        date_trunc('day', local_now) AT TIME ZONE 'Africa/Cairo' AS day_start,
        (date_trunc('day', local_now) + INTERVAL '1 day') AT TIME ZONE 'Africa/Cairo' AS day_end,
        date_trunc('month', local_now) AT TIME ZONE 'Africa/Cairo' AS month_start,
        (date_trunc('month', local_now) + INTERVAL '1 month') AT TIME ZONE 'Africa/Cairo' AS month_end,
        date_trunc('month', local_now) AS local_month
      FROM clock
    ), city_issues AS (
      SELECT * FROM issues WHERE COALESCE(issue_type, 'city') = 'city'
    ), issue_counts AS (
      SELECT count(*) FILTER (WHERE status NOT IN ('resolved', 'closed'))::int AS unresolved,
        count(*) FILTER (WHERE status NOT IN ('resolved', 'closed', 'in_progress'))::int AS awaiting_response
      FROM city_issues
    ), monthly_issues AS (
      SELECT count(*)::int AS total,
        count(*) FILTER (WHERE status IN ('resolved', 'closed'))::int AS resolved,
        count(*) FILTER (WHERE status = 'in_progress')::int AS in_progress,
        count(*) FILTER (WHERE status NOT IN ('resolved', 'closed', 'in_progress'))::int AS open
      FROM city_issues, bounds WHERE created_at >= month_start AND created_at < month_end
    ), transport AS (
      SELECT count(*) FILTER (WHERE status = 'delayed')::int AS delayed,
        count(*) FILTER (WHERE status = 'cancelled')::int AS cancelled
      FROM rounds, bounds WHERE date_time_start >= day_start AND date_time_start < day_end
    ), unread AS (
      SELECT
        (SELECT count(*)::int FROM messages m
          WHERE m.sender_role <> 'admin' AND m.read_at IS NULL
            AND EXISTS (SELECT 1 FROM complaints k
              WHERE k.conversation_id = m.conversation_id AND k.admin_id IS NOT NULL)) AS citizens,
        (SELECT count(*)::int FROM admin_provider_messages
          WHERE sender_role = 'provider' AND read_at IS NULL) AS providers
    ), months AS (
      SELECT generate_series(local_month - INTERVAL '5 months', local_month, INTERVAL '1 month') AS month
      FROM bounds
    ), booking_months AS (
      SELECT date_trunc('month', b.created_at AT TIME ZONE 'Africa/Cairo') AS month,
        count(*)::int AS requests, count(*) FILTER (WHERE b.status = 'completed')::int AS completed
      FROM service_bookings b, bounds
      WHERE b.created_at >= (local_month - INTERVAL '5 months') AT TIME ZONE 'Africa/Cairo'
        AND b.created_at < month_end
      GROUP BY 1
    ), activity AS (
      SELECT 'issue-' || i.issue_id AS key, 'ISS-' || lpad(i.issue_id::text, greatest(4, length(i.issue_id::text)), '0') AS reference,
        COALESCE(c.full_name, 'A citizen') || ' reported ' || COALESCE(i.title, i.issue_category, 'a city issue') AS description,
        i.status, i.created_at AS occurred_at, NULL::text AS href
      FROM city_issues i LEFT JOIN citizens c ON c.citizen_id = i.citizen_id
      UNION ALL
      SELECT 'booking-' || b.booking_id, 'BK-' || lpad(b.booking_id::text, greatest(4, length(b.booking_id::text)), '0'),
        COALESCE(c.full_name, 'A citizen') || ' · ' || COALESCE(s.service_name, 'Service booking'),
        b.status, COALESCE(b.updated_at, b.created_at), NULL::text
      FROM service_bookings b
      LEFT JOIN citizens c ON c.citizen_id = b.citizen_id
      LEFT JOIN service_slots sl ON sl.slot_id = b.slot_id
      LEFT JOIN provider_services ps ON ps.provider_service_id = sl.provider_service_id
      LEFT JOIN services s ON s.service_id = ps.service_id
      UNION ALL
      SELECT 'complaint-' || k.complaint_id, 'TKT-' || lpad(k.complaint_id::text, greatest(4, length(k.complaint_id::text)), '0'),
        COALESCE(c.full_name, 'A citizen') || ' · ' || COALESCE(k.subject, LEFT(k.description, 80), 'Support request'),
        k.resolution_status, COALESCE(k.updated_at, k.created_at), '/messages/citizens/' || k.complaint_id
      FROM complaints k LEFT JOIN citizens c ON c.citizen_id = k.citizen_id
      WHERE k.admin_id IS NOT NULL
    ), recent AS (
      SELECT * FROM activity ORDER BY occurred_at DESC NULLS LAST, key LIMIT 20
    )
    SELECT json_build_object(
      'generated_at', bounds.as_of,
      'citizens', (SELECT json_build_object('total', count(*)::int,
        'new_this_month', count(*) FILTER (WHERE created_at >= month_start AND created_at < month_end)::int,
        'pending_approval', count(*) FILTER (WHERE account_status = 'pending')::int) FROM citizens),
      'providers', (SELECT json_build_object('total', count(*)::int) FROM providers),
      'requests', (SELECT json_build_object(
        'active', count(*) FILTER (WHERE b.status IN ('pending', 'confirmed', 'in_progress'))::int,
        'scheduled_today', count(*) FILTER (WHERE b.status IN ('confirmed', 'in_progress')
          AND sl.start_time >= day_start AND sl.start_time < day_end)::int)
        FROM service_bookings b LEFT JOIN service_slots sl ON sl.slot_id = b.slot_id),
      'issues', (SELECT row_to_json(issue_counts) FROM issue_counts),
      'issue_status', (SELECT row_to_json(monthly_issues) FROM monthly_issues),
      'transport', (SELECT row_to_json(transport) FROM transport),
      'unread', (SELECT row_to_json(unread) FROM unread),
      'service_chart', (SELECT json_agg(json_build_object(
        'month', to_char(m.month, 'YYYY-MM'), 'label', to_char(m.month, 'Mon'),
        'requests', COALESCE(b.requests, 0), 'completed', COALESCE(b.completed, 0)) ORDER BY m.month)
        FROM months m LEFT JOIN booking_months b ON b.month = m.month),
      'recent_activity', COALESCE((SELECT json_agg(row_to_json(recent) ORDER BY occurred_at DESC NULLS LAST, key) FROM recent), '[]'::json)
    ) AS dashboard FROM bounds
  `, [asOf]);
  return rows[0].dashboard;
}
