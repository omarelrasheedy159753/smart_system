import { AppError } from '../../middleware/error.middleware.js';
import * as repo from './bookings.repository.js';

export const PROVIDER_TRANSITIONS = {
  pending: ['confirmed', 'rejected'],
  confirmed: ['in_progress', 'cancelled'],
  in_progress: ['completed'],
};

function parseId(value) {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id <= 0 || id > 2147483647) throw new AppError('Booking not found.', 404);
  return id;
}

function date(value) {
  if (typeof value !== 'string' || !/(?:Z|[+-]\d{2}:\d{2})$/i.test(value)) {
    throw new AppError('Choose a valid appointment date and time.', 400);
  }
  const ms = Date.parse(value);
  if (!Number.isFinite(ms)) throw new AppError('Choose a valid appointment date and time.', 400);
  return ms;
}

export function validateBooking(body = {}, now = Date.now()) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new AppError('Enter your booking details.', 400);
  const provider_service_id = Number(body.provider_service_id);
  if (!Number.isInteger(provider_service_id) || provider_service_id <= 0 || provider_service_id > 2147483647) {
    throw new AppError('Choose a service to book.', 400);
  }
  const start = date(body.start_time);
  // A provisional slot supports the existing scheduling schema. Citizens only
  // choose their preferred start; the provider agrees the actual work duration.
  const end = body.end_time === undefined ? start + 3600000 : date(body.end_time);
  if (start <= now) throw new AppError('Choose an appointment time in the future.', 400);
  if (start > now + 365 * 86400000) throw new AppError('Choose a date within the next year.', 400);
  if (end - start < 15 * 60000 || end - start > 8 * 3600000) {
    throw new AppError('Choose an appointment length between 15 minutes and 8 hours.', 400);
  }
  const location = typeof body.location === 'string' ? body.location.trim() : '';
  if (location.length < 5 || location.length > 255) throw new AppError('Enter an address between 5 and 255 characters.', 400);
  if (body.notes !== undefined && typeof body.notes !== 'string') throw new AppError('Notes must be text.', 400);
  const notes = (body.notes || '').trim();
  if (notes.length > 2000) throw new AppError('Notes must be 2,000 characters or less.', 400);
  // Prices, status, and citizen identity always come from the server.
  return { provider_service_id, start_time: new Date(start).toISOString(), end_time: new Date(end).toISOString(), location, notes };
}

function shape(row) {
  if (!row) return null;
  const { offering_status: _status, ...booking } = row;
  return { ...booking, price: Number(booking.price) };
}

export async function listBookings(role, ownerId) {
  return (await repo.findBookings(role, ownerId)).map(shape);
}

export async function getBooking(role, ownerId, bookingId) {
  const row = await repo.findBooking(role, ownerId, parseId(bookingId));
  if (!row) throw new AppError('Booking not found.', 404);
  return shape(row);
}

export async function requestBooking(citizenId, body) {
  return shape(await repo.createBooking(citizenId, validateBooking(body)));
}

export async function updateStatus(role, ownerId, bookingId, body = {}) {
  if (!body || typeof body.status !== 'string') throw new AppError('Choose a booking status.', 400);
  const id = parseId(bookingId);
  const booking = await repo.findBooking(role, ownerId, id);
  if (!booking) throw new AppError('Booking not found.', 404);
  const allowed = role === 'provider'
    ? PROVIDER_TRANSITIONS[booking.status] || []
    : ['pending', 'confirmed'].includes(booking.status) ? ['cancelled'] : [];
  if (!allowed.includes(body.status)) throw new AppError('This booking cannot be changed to that status.', 409);
  if (body.status === 'confirmed' && (booking.offering_status !== 'active' || new Date(booking.start_time).getTime() <= Date.now())) {
    throw new AppError('This service or appointment time is no longer available. Decline the request so the citizen can book again.', 409);
  }
  const updated = await repo.changeStatus(role, ownerId, id, booking.status, body.status);
  if (!updated) throw new AppError('The booking changed. Refresh and try again.', 409);
  return shape(updated);
}
