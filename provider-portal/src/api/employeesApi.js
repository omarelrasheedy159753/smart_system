import { apiRequest } from './client.js'

const BASE = '/provider/employees'

export function getEmployees() {
  return apiRequest(BASE, { method: 'GET' }, 'Failed to load employees.')
}

export async function getEmployee(id) {
  const data = await apiRequest(`${BASE}/${id}`, { method: 'GET' }, 'Failed to load the employee.')
  return data.employee
}

export async function saveEmployee(employee, id) {
  const data = await apiRequest(id ? `${BASE}/${id}` : BASE, {
    method: id ? 'PUT' : 'POST', body: JSON.stringify(employee),
  }, 'Failed to save the employee.')
  return data.employee
}

export function removeEmployee(id) {
  return apiRequest(`${BASE}/${id}`, { method: 'DELETE' }, 'Failed to remove the employee.')
}
