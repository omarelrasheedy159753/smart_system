import { apiRequest } from './client'
export async function getChats() { return (await apiRequest('/chats')).chats }
export async function getProviders() { return (await apiRequest('/chats/providers')).providers }
export async function openChat(providerId) { return (await apiRequest('/chats', { method: 'POST', body: JSON.stringify({ provider_id: providerId }) })).chat }
export const directChatApi = {
  getMessages: (id, limit = 100) => apiRequest(`/chats/${id}/messages?limit=${limit}`),
  async sendMessage(id, body, clientId) {
    return (await apiRequest(`/chats/${id}/messages`, { method: 'POST', body: JSON.stringify({ body, client_message_id: clientId }) })).message
  },
  async markRead(id, messageIds) {
    return (await apiRequest(`/chats/${id}/read`, { method: 'POST', body: JSON.stringify({ message_ids: messageIds }) })).receipts
  },
}
