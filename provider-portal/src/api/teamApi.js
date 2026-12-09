import { apiRequest } from './client.js'

const BASE = '/provider/team'
const json = (method, body) => ({ method, body: JSON.stringify(body) })

// ---------- complaints ----------
export function getComplaints() {
  return apiRequest(`${BASE}/complaints`, { method: 'GET' }, 'Failed to load complaints.')
}

export async function createComplaint(complaint) {
  const data = await apiRequest(`${BASE}/complaints`, json('POST', complaint), 'Failed to log the complaint.')
  return data.complaint
}

export async function respondToComplaint(id, response) {
  const data = await apiRequest(`${BASE}/complaints/${id}`, json('PUT', response), 'Failed to save the reply.')
  return data.complaint
}

// ---------- channels ----------
export async function getChannels() {
  const data = await apiRequest(`${BASE}/channels`, { method: 'GET' }, 'Failed to load channels.')
  return data.channels
}

export async function createChannel(channel) {
  const data = await apiRequest(`${BASE}/channels`, json('POST', channel), 'Failed to create the channel.')
  return data.channels
}

export function deleteChannel(id) {
  return apiRequest(`${BASE}/channels/${id}`, { method: 'DELETE' }, 'Failed to delete the channel.')
}

export function getMessages(channelId) {
  return apiRequest(`${BASE}/channels/${channelId}/messages`, { method: 'GET' }, 'Failed to load messages.')
}

export async function sendMessage(channelId, body) {
  const data = await apiRequest(`${BASE}/channels/${channelId}/messages`, json('POST', { body }), 'Failed to send the message.')
  return data.message
}

// ---------- announcements ----------
export async function getAnnouncements() {
  const data = await apiRequest(`${BASE}/announcements`, { method: 'GET' }, 'Failed to load announcements.')
  return data.announcements
}

export async function createAnnouncement(announcement) {
  const data = await apiRequest(`${BASE}/announcements`, json('POST', announcement), 'Failed to post the announcement.')
  return data.announcement
}

export async function pinAnnouncement(id, pinned) {
  const data = await apiRequest(`${BASE}/announcements/${id}`, json('PATCH', { pinned }), 'Failed to update the announcement.')
  return data.announcement
}

export function deleteAnnouncement(id) {
  return apiRequest(`${BASE}/announcements/${id}`, { method: 'DELETE' }, 'Failed to delete the announcement.')
}
