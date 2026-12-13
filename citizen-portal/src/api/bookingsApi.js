import { apiRequest } from './client.js';

export async function getBookings() {
  const data = await apiRequest('/bookings', { method: 'GET' }, 'Failed to load bookings.');
  return data.bookings;
}

export async function createBooking(body) {
  const data = await apiRequest('/bookings', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  }, 'Failed to request this service.');
  return data.booking;
}

export async function cancelBooking(id) {
  const data = await apiRequest(`/bookings/${id}/status`, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'cancelled' }),
  }, 'Failed to cancel the booking.');
  return data.booking;
}
