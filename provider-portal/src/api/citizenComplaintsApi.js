import { apiRequest } from './client.js'

const BASE = '/provider/citizen-complaints'
const json = (method, body) => ({ method, body: JSON.stringify(body) })

export function getCitizenComplaints() {
  return apiRequest(BASE, { method: 'GET' }, 'Failed to load citizen complaints.')
}

export function getCitizenComplaint(id) {
  return apiRequest(`${BASE}/${id}`, { method: 'GET' }, 'Failed to load the complaint.')
}

export function replyToCitizen(id, messageText, status) {
  return apiRequest(`${BASE}/${id}/messages`, json('POST', { message_text: messageText, ...(status ? { status } : {}) }), 'Failed to send the reply.')
}

export async function setCitizenComplaintStatus(id, status) {
  const data = await apiRequest(`${BASE}/${id}/status`, json('PATCH', { status }), 'Failed to update the status.')
  return data.complaint
}
