import { apiRequest } from './client.js'

// Direct conversation between this provider and the city administration
export function getAdminMessages() {
  return apiRequest('/provider/admin-messages', { method: 'GET' }, 'Failed to load messages from the city administration.')
}

export async function getAdminUnread() {
  const data = await apiRequest('/provider/admin-messages/unread', { method: 'GET' }, 'Failed to load unread messages.')
  return data.unread
}

export async function sendAdminMessage(messageText) {
  const data = await apiRequest('/provider/admin-messages', { method: 'POST', body: JSON.stringify({ message_text: messageText }) }, 'Failed to send the message.')
  return data.message
}
