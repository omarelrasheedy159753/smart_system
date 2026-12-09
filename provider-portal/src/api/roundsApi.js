import { apiRequest } from './client.js'

const BASE_URL = '/provider/trips'
export const SERVICE_TIME_ZONE = 'Africa/Cairo'

// "2026-11-25" in service time
export function serviceDate(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: SERVICE_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(date)
}

// "14:30" in service time
export function serviceTime(value) {
  return new Date(value).toLocaleTimeString('en-GB', {
    timeZone: SERVICE_TIME_ZONE, hour: '2-digit', minute: '2-digit',
  })
}

// { date, trips }
export async function getTrips(routeId, date) {
  const params = new URLSearchParams({ route_id: String(routeId) })
  if (date) params.set('date', date)
  return apiRequest(`${BASE_URL}?${params}`, { method: 'GET' }, 'Failed to load the timetable.')
}

export async function delayTrip(id, minutes) {
  const data = await apiRequest(`${BASE_URL}/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ action: 'delay', minutes }),
  }, 'Failed to delay the trip.')
  return data.trip
}

export async function cancelTrip(id) {
  const data = await apiRequest(`${BASE_URL}/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ action: 'cancel' }),
  }, 'Failed to cancel the trip.')
  return data.trip
}
