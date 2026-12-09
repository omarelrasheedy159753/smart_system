import { apiRequest } from './client.js'

const BASE_URL = '/provider/services'

// Must match the backend lists (providerServices.service.js)
export const CATEGORIES = [
  'Home maintenance',
  'Cleaning',
  'Utilities',
  'Health',
  'Local transport',
  'Accessibility',
  'Airport transfer',
  'Private charter',
  'Special events',
  'Other',
]
export const PRICE_UNITS = [
  { value: 'trip', label: 'Per trip' },
  { value: 'hour', label: 'Per hour' },
  { value: 'seat', label: 'Per seat' },
  { value: 'visit', label: 'Per visit' },
]
export const AVAILABLE_DAYS = [
  'Monday – Friday',
  'Monday – Saturday',
  'Daily',
  'Weekends only',
  'By appointment',
]

// { services, counts: { all, active, inactive } }
export async function getServices() {
  return apiRequest(BASE_URL, { method: 'GET' }, 'Failed to load services.')
}

export async function getService(id) {
  const data = await apiRequest(`${BASE_URL}/${id}`, { method: 'GET' }, 'Failed to load the service.')
  return data.service
}

export async function createService(service) {
  const data = await apiRequest(BASE_URL, {
    method: 'POST',
    body: JSON.stringify(service),
  }, 'Failed to create the service.')
  return data.service
}

export async function updateService(id, service) {
  const data = await apiRequest(`${BASE_URL}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(service),
  }, 'Failed to save the service.')
  return data.service
}

export async function setServiceActive(id, isActive) {
  const data = await apiRequest(`${BASE_URL}/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ is_active: isActive }),
  }, 'Failed to update the service status.')
  return data.service
}
