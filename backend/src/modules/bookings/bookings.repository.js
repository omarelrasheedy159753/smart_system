import pool from '../../config/db.js';
import { AppError } from '../../middleware/error.middleware.js';

const COLUMNS = `
  b.booking_id, b.citizen_id, b.status, b.location, b.notes, b.rating,
  b.created_at, b.updated_at, sl.start_time, sl.end_time,
  ps.provider_service_id, ps.provider_id, ps.status AS offering_status,
  s.service_id, s.service_name, s.category,
  COALESCE(b.quoted_price, ps.price) AS price,
  COALESCE(b.quoted_price_unit, s.price_unit) AS price_unit,
  p.organization_name AS provider_name, c.full_name AS citizen_name, c.email AS citizen_email
`;
const JOINS = `
  JOIN service_slots sl ON sl.slot_id = b.slot_id
  JOIN provider_services ps ON ps.provider_service_id = sl.provider_service_id
  JOIN services s ON s.service_id = ps.service_id
  JOIN providers p ON p.provider_id = ps.provider_id
  JOIN citizens c ON c.citizen_id = b.citizen_id
`;

function ownerColumn(role) {
  return role === 'provider' ? 'ps.provider_id' : 'b.citizen_id';
}

export async function findBookings(role, ownerId) {
  const { rows } = await pool.query(`
    SELECT ${COLUMNS} FROM service_bookings b ${JOINS}
    WHERE ${ownerColumn(role)} = $1 ORDER BY b.created_at DESC, b.booking_id DESC
  `, [ownerId]);
  return rows;
}

export async function findBooking(role, ownerId, bookingId, db = pool) {
  const { rows } = await db.query(`
    SELECT ${COLUMNS} FROM service_bookings b ${JOINS}
    WHERE ${ownerColumn(role)} = $1 AND b.booking_id = $2
  `, [ownerId, bookingId]);
  return rows[0] || null;
}

export async function createBooking(citizenId, input) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // Serialize requests for the offering so simultaneous submissions cannot
    // bypass the duplicate check. Re-check duplicates after acquiring the lock.
    const { rows: offerings } = await client.query(`
      SELECT ps.provider_service_id, ps.price, s.price_unit
      FROM provider_services ps JOIN services s ON s.service_id = ps.service_id
      WHERE ps.provider_service_id = $1 AND ps.status = 'active'
      FOR UPDATE OF ps
    `, [input.provider_service_id]);
    const offering = offerings[0];
    if (!offering) throw new AppError('This service is no longer available.', 404);

    const { rowCount } = await client.query(`
      SELECT b.booking_id FROM service_bookings b
      JOIN service_slots sl ON sl.slot_id = b.slot_id
      WHERE b.citizen_id = $1 AND sl.provider_service_id = $2
        AND b.status IN ('pending', 'confirmed', 'in_progress')
        AND sl.start_time < $4::timestamptz AND sl.end_time > $3::timestamptz
    `, [citizenId, input.provider_service_id, input.start_time, input.end_time]);
    if (rowCount) throw new AppError('You already have a request for this service during that time.', 409);

    const { rows: slots } = await client.query(`
      INSERT INTO service_slots (provider_service_id, start_time, end_time, capacity, status)
      VALUES ($1, $2, $3, 1, 'requested') RETURNING slot_id
    `, [input.provider_service_id, input.start_time, input.end_time]);
    const { rows } = await client.query(`
      INSERT INTO service_bookings
        (citizen_id, slot_id, status, location, notes, quoted_price, quoted_price_unit)
      VALUES ($1, $2, 'pending', $3, $4, $5, $6) RETURNING booking_id
    `, [citizenId, slots[0].slot_id, input.location, input.notes, offering.price, offering.price_unit]);
    const booking = await findBooking('citizen', citizenId, rows[0].booking_id, client);
    await client.query('COMMIT');
    return booking;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function changeStatus(role, ownerId, bookingId, expectedStatus, status) {
  const { rows } = await pool.query(`
    WITH changed_booking AS (
      UPDATE service_bookings b SET status = $4, updated_at = NOW()
      FROM service_slots sl, provider_services ps
      WHERE b.booking_id = $2 AND b.status = $3
        AND sl.slot_id = b.slot_id AND ps.provider_service_id = sl.provider_service_id
        AND ${ownerColumn(role)} = $1
        AND ($4 <> 'confirmed' OR ps.status = 'active')
      RETURNING b.*
    ), changed_slot AS (
      UPDATE service_slots sl SET status = CASE
        WHEN $4 IN ('cancelled', 'rejected') THEN 'cancelled'
        WHEN $4 = 'confirmed' THEN 'scheduled' ELSE $4 END
      FROM changed_booking b WHERE sl.slot_id = b.slot_id RETURNING sl.*
    ), changed_task AS (
      UPDATE employee_tasks t SET
        status = CASE WHEN b.status IN ('cancelled','rejected') THEN 'cancelled'
          WHEN b.status = 'completed' THEN 'completed'
          WHEN b.status = 'in_progress' AND t.status = 'todo' THEN 'in_progress' ELSE t.status END,
        progress = CASE WHEN b.status = 'completed' THEN 100 ELSE t.progress END,
        completed_at = CASE WHEN b.status = 'completed' THEN COALESCE(t.completed_at,NOW()) ELSE NULL END,
        updated_at = NOW()
      FROM changed_booking b WHERE t.booking_id = b.booking_id RETURNING t.task_id
    )
    SELECT ${COLUMNS} FROM changed_booking b
    JOIN changed_slot sl ON sl.slot_id = b.slot_id
    JOIN provider_services ps ON ps.provider_service_id = sl.provider_service_id
    JOIN services s ON s.service_id = ps.service_id
    JOIN providers p ON p.provider_id = ps.provider_id
    JOIN citizens c ON c.citizen_id = b.citizen_id
  `, [ownerId, bookingId, expectedStatus, status]);
  return rows[0] || null;
}
