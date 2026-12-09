import { apiRequest } from './client.js'

const BASE_URL = '/provider/routes'

// Days of the week as stored (0 = Sunday), listed Saturday first
export const WEEK_DAYS = [
  { value: 6, label: 'Sat' },
  { value: 0, label: 'Sun' },
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
]

export const MIN_FREQUENCY = 10

export async function getRoutes() {
  const data = await apiRequest(BASE_URL, { method: 'GET' }, 'Failed to load routes.')
  return data.routes
}

export async function getRoute(id) {
  const data = await apiRequest(`${BASE_URL}/${id}`, { method: 'GET' }, 'Failed to load the route.')
  return data.route
}

// Road path + trip time for stops being edited (nothing is saved)
export async function previewRoute(stops, frequencyMinutes, options = {}) {
  const data = await apiRequest(`${BASE_URL}/preview`, {
    method: 'POST',
    body: JSON.stringify({
      stops,
      frequency_minutes: frequencyMinutes,
      depot_id: options.depotId ?? null,
      rest_minutes: options.restMinutes ?? 4,
    }),
  }, 'Could not build the route path.')
  return data.preview
}

// { route, trips_created, warning }
export async function saveRoute(id, route) {
  return apiRequest(id ? `${BASE_URL}/${id}` : BASE_URL, {
    method: id ? 'PUT' : 'POST',
    body: JSON.stringify(route),
  }, 'Failed to save the route.')
}

export async function setRouteActive(id, isActive) {
  const data = await apiRequest(`${BASE_URL}/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ is_active: isActive }),
  }, 'Failed to update the route.')
  return data.route
}

export function daysLabel(days = []) {
  if (!days?.length) return '—'
  if (days.length === 7) return 'Every day'
  return WEEK_DAYS.filter((d) => days.includes(d.value)).map((d) => d.label).join(', ')
}
