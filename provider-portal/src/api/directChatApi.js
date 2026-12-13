import { apiRequest } from './client.js'
const BASE = '/provider/team/direct-chats'
export async function getDirectChats() {
  return (await apiRequest(BASE, { method: 'GET' }, 'Failed to load private chats.')).chats
}
export async function openDirectChat(employeeId) {
  return (await apiRequest(BASE, { method: 'POST', body: JSON.stringify({ employee_id: employeeId }) }, 'Failed to open this chat.')).chat
}
export const directChatApi = {
  getMessages: (id, limit = 100) => apiRequest(`${BASE}/${id}/messages?limit=${limit}`, { method: 'GET' }, 'Failed to load messages.'),
  async sendMessage(id, body, clientId) {
    return (await apiRequest(`${BASE}/${id}/messages`, { method: 'POST', body: JSON.stringify({ body, client_message_id: clientId }) }, 'Failed to send this message.')).message
  },
  async markRead(id, messageIds) {
    return (await apiRequest(`${BASE}/${id}/read`, { method: 'POST', body: JSON.stringify({ message_ids: messageIds }) }, 'Failed to update read receipts.')).receipts
  },
}
