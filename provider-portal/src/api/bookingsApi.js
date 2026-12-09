import { apiRequest } from './client.js'

export async function getBookings() {
  const data = await apiRequest('/provider/bookings', { method: 'GET' }, 'Failed to load requests.')
  return data.bookings
}

export async function getBooking(id) {
  const data = await apiRequest(`/provider/bookings/${id}`, { method: 'GET' }, 'Failed to load the request.')
  return data.booking
}

export async function setBookingStatus(id, status) {
  const data = await apiRequest(`/provider/bookings/${id}/status`, {
    method: 'PATCH', body: JSON.stringify({ status }),
  }, 'Failed to update the request.')
  return data.booking
}
