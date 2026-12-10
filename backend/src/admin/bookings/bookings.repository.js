// admin/bookings/bookings.repository.js — SQL for the admin bookings overview
import pool from '../../config/db.js';

const TZ = 'Africa/Cairo';

export async function listBookings() {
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
  return rows;
}
