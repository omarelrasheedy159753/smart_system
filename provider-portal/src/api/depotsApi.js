import { apiRequest } from './client.js'

const BASE_URL = '/provider/depots'

export async function getDepots() {
  const data = await apiRequest(BASE_URL, { method: 'GET' }, 'Failed to load depots.')
  return data.depots
}

export async function saveDepot(id, depot) {
  const data = await apiRequest(id ? `${BASE_URL}/${id}` : BASE_URL, {
    method: id ? 'PUT' : 'POST',
    body: JSON.stringify(depot),
  }, 'Failed to save the depot.')
  return data.depot
}

export async function deleteDepot(id) {
  await apiRequest(`${BASE_URL}/${id}`, { method: 'DELETE' }, 'Failed to remove the depot.')
}
