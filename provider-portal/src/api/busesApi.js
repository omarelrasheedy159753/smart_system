import { apiRequest } from './client.js'

const BASE_URL = '/provider/buses'

export const BUS_STATUS_LABELS = {
  available: 'Available',
  on_route: 'On route',
  delayed: 'Delayed',
  maintenance: 'Maintenance',
  retired: 'Retired',
}

// { buses, counts: { total, on_route, available, maintenance, retired, active_routes } }
export async function getBuses() {
  return apiRequest(BASE_URL, { method: 'GET' }, 'Failed to load buses.')
}

export async function createBus(bus) {
  const data = await apiRequest(BASE_URL, {
    method: 'POST',
    body: JSON.stringify(bus),
  }, 'Failed to add the bus.')
  return data.bus
}

export async function updateBus(id, bus) {
  const data = await apiRequest(`${BASE_URL}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(bus),
  }, 'Failed to save the bus.')
  return data.bus
}

export async function deleteBus(id) {
  await apiRequest(`${BASE_URL}/${id}`, { method: 'DELETE' }, 'Failed to remove the bus.')
}
