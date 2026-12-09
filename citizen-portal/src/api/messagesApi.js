import { apiRequest } from './client.js';

const BASE_URL = '/messages';

export async function getConversations() {
  const data = await apiRequest(`${BASE_URL}/conversations`, {
    method: 'GET',
    credentials: 'include',
  }, 'Failed to load conversations.');
  return data.conversations;
}

export async function getConversationMessages(conversationId) {
  const data = await apiRequest(`${BASE_URL}/conversations/${conversationId}`, {
    method: 'GET',
    credentials: 'include',
  }, 'Failed to load messages.');
  return data;
}

export async function sendChatMessage(conversationId, messageText) {
  const data = await apiRequest(`${BASE_URL}/conversations/${conversationId}/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ message_text: messageText }),
  }, 'Failed to send message.');
  return data.message;
}
