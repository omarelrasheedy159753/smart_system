import { apiRequest } from './client.js'

const BASE = '/provider/issues'

export async function getIssues({ type, status } = {}) {
  const params = new URLSearchParams()
  if (type) params.set('type', type)
  if (status) params.set('status', status)
  const query = params.toString() ? `?${params}` : ''
  const data = await apiRequest(`${BASE}${query}`, { method: 'GET' }, 'Failed to load citizen issues.')
  return data.issues
}

const API = (import.meta.env?.VITE_API_BASE_URL || '/api').replace(/\/+$/, '')
// Logged-in URL of one issue photo/file (the login cookie is sent automatically)
export const issueFileUrl = (issueId, imageId) => `${API}${BASE}/${issueId}/images/${imageId}`
// Logged-in URL of one proof photo an employee sent when finishing a task
export const evidenceFileUrl = (taskId, evidenceId) => `${API}/provider/tasks/${taskId}/evidence/${evidenceId}`

export async function getAvailability({ start_at, end_at, issue_id }, signal) {
  const params = new URLSearchParams({ start_at, end_at })
  if (issue_id) params.set('issue_id', issue_id)
  const data = await apiRequest(`${BASE}/availability?${params}`, { method: 'GET', signal }, 'Failed to check availability.')
  return data.employees
}

export async function assignIssue(id, assignment) {
  const data = await apiRequest(`${BASE}/${id}/assign`, {
    method: 'POST', body: JSON.stringify(assignment),
  }, 'Failed to assign the issue.')
  return data.issue
}
