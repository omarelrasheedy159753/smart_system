import { apiRequest } from './client.js'

const json = (method, body) => ({ method, body: JSON.stringify(body) })

export const ADMIN_NOTIFICATIONS_CHANGED = 'admin-notifications-changed'

export function getNotifications(status = 'all', page = 1, options = {}) {
  return apiRequest(`/admin/notifications?status=${encodeURIComponent(status)}&page=${page}`,
    { ...options, method: 'GET' }, 'Failed to load notifications.')
}

export function getNotificationUnread() {
  return apiRequest('/admin/notifications/unread', { method: 'GET' }, 'Failed to load notification count.')
}

async function updateNotifications(path) {
  const data = await apiRequest(path, { method: 'PATCH' }, 'Failed to update notifications.')
  window.dispatchEvent(new CustomEvent(ADMIN_NOTIFICATIONS_CHANGED, { detail: { unread: data.unread } }))
  return data
}

export const markNotificationRead = (id) => updateNotifications(`/admin/notifications/${id}/read`)
export const markAllNotificationsRead = () => updateNotifications('/admin/notifications/read-all')

export async function loginAdmin(email, password) {
  const data = await apiRequest('/admin/auth/login', json('POST', { email, password }), 'Login failed.')
  return data.admin
}

export async function getCurrentAdmin() {
  const data = await apiRequest('/admin/auth/me', { method: 'GET' }, 'Your session could not be verified.')
  return data.admin
}

export function logoutAdmin() {
  return apiRequest('/admin/auth/logout', { method: 'POST' }, 'Logout failed.')
}

export async function getDashboard(options = {}) {
  const data = await apiRequest('/admin/dashboard', { ...options, method: 'GET' }, 'Failed to load the dashboard.')
  return data.dashboard
}

// ---------- citizen complaints sent to the city ----------
export function getCitizenContacts() {
  return apiRequest('/admin/complaints/citizens', { method: 'GET' }, 'Failed to load citizens.')
}

export async function startCitizenConversation(citizenId, subject, messageText) {
  const data = await apiRequest(`/admin/complaints/citizens/${citizenId}/messages`,
    json('POST', { subject, message_text: messageText }), 'Failed to start the conversation.')
  return data.complaint
}

export function getComplaints() {
  return apiRequest('/admin/complaints', { method: 'GET' }, 'Failed to load complaints.')
}

export function getComplaint(id) {
  return apiRequest(`/admin/complaints/${id}`, { method: 'GET' }, 'Failed to load the complaint.')
}

export function replyToComplaint(id, messageText, status) {
  return apiRequest(`/admin/complaints/${id}/messages`, json('POST', { message_text: messageText, ...(status ? { status } : {}) }), 'Failed to send the reply.')
}

export async function setComplaintStatus(id, status) {
  const data = await apiRequest(`/admin/complaints/${id}/status`, json('PATCH', { status }), 'Failed to update the status.')
  return data.complaint
}

// ---------- direct messages with service providers ----------
export function getProviderThreads() {
  return apiRequest('/admin/provider-messages', { method: 'GET' }, 'Failed to load provider messages.')
}

export function getProviderThread(providerId) {
  return apiRequest(`/admin/provider-messages/${providerId}`, { method: 'GET' }, 'Failed to load the conversation.')
}

export async function sendProviderMessage(providerId, messageText) {
  const data = await apiRequest(`/admin/provider-messages/${providerId}`, json('POST', { message_text: messageText }), 'Failed to send the message.')
  return data.message
}

export function getCitizenApplications(status = 'pending') {
  return apiRequest(`/admin/citizen-approvals?status=${encodeURIComponent(status)}`, { method: 'GET' }, 'Failed to load applications.')
}

export const citizenDocumentUrl = (citizenId) => `${(import.meta.env?.VITE_API_BASE_URL || '/api').replace(/\/+$/, '')}/admin/citizen-approvals/${citizenId}/document`

export function approveCitizen(citizenId) {
  return apiRequest(`/admin/citizen-approvals/${citizenId}/approve`, { method: 'POST' }, 'Failed to approve the application.')
}

export function rejectCitizen(citizenId, reason) {
  return apiRequest(`/admin/citizen-approvals/${citizenId}/reject`, json('POST', { reason }), 'Failed to reject the application.')
}

// ---------- city-wide data (providers, bookings, issues, transport) ----------
export const getCitizensData = () => apiRequest('/admin/data/citizens', { method: 'GET' }, 'Failed to load citizens.')
export const getCitizenData = (id) => apiRequest(`/admin/data/citizens/${id}`, { method: 'GET' }, 'Failed to load the citizen.')
export const getProvidersData =() => apiRequest('/admin/data/providers', { method: 'GET' }, 'Failed to load providers.')
export const getProviderData = (id) => apiRequest(`/admin/data/providers/${id}`, { method: 'GET' }, 'Failed to load the provider.')
export const getBookingsData = () => apiRequest('/admin/data/bookings', { method: 'GET' }, 'Failed to load bookings.')
export const getIssuesData = () => apiRequest('/admin/data/issues', { method: 'GET' }, 'Failed to load city issues.')
export const getTransportData = () => apiRequest('/admin/data/transport', { method: 'GET' }, 'Failed to load transportation.')

export async function getTransitRoutes() {
  const data = await apiRequest('/admin/data/transit/routes', { method: 'GET' }, 'Failed to load routes.')
  return data.routes
}
export const getLiveTrips = () => apiRequest('/admin/data/transit/live', { method: 'GET' }, 'Failed to load live buses.')

export function resendDecisionEmail(citizenId) {
  return apiRequest(`/admin/citizen-approvals/${citizenId}/resend-email`, { method: 'POST' }, 'Failed to resend the e-mail.')
}

export function createProvider(providerData) {
  return apiRequest(
    '/admin/data/providers',
    json('POST', providerData),
    'Failed to create provider.'
  );
}