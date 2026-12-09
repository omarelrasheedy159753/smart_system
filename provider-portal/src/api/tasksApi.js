import { apiRequest } from './client.js'

const BASE = '/provider/tasks'

export async function getTasks() {
  const data = await apiRequest(BASE, { method: 'GET' }, 'Failed to load tasks.')
  return data.tasks
}

export async function saveTask(task, id) {
  const data = await apiRequest(id ? `${BASE}/${id}` : BASE, {
    method: id ? 'PUT' : 'POST', body: JSON.stringify(task),
  }, 'Failed to save the task.')
  return data.task
}

export async function moveTask(id, status) {
  const data = await apiRequest(`${BASE}/${id}/status`, {
    method: 'PATCH', body: JSON.stringify({ status }),
  }, 'Failed to move the task.')
  return data.task
}

export function deleteTask(id) {
  return apiRequest(`${BASE}/${id}`, { method: 'DELETE' }, 'Failed to delete the task.')
}

export async function getPerformance(month) {
  const query = month ? `?month=${encodeURIComponent(month)}` : ''
  const data = await apiRequest(`${BASE}/performance${query}`, { method: 'GET' }, 'Failed to load performance.')
  return data.performance
}
