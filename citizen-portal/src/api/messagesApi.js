// src/api/messagesApi.js — API client for messages module
const BASE_URL = 'http://localhost:5000/api/messages';

// Get list of all conversations for the logged in citizen
export async function getConversations() {
  const res = await fetch(`${BASE_URL}/conversations`, {
    method: 'GET',
    credentials: 'include',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to load conversations.');
  return data.conversations;
}

// Get message history for a conversation
export async function getConversationMessages(conversationId) {
  const res = await fetch(`${BASE_URL}/conversations/${conversationId}`, {
    method: 'GET',
    credentials: 'include',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to load messages.');
  return data; // { conversation, messages }
}

// Send a new message in a conversation
export async function sendChatMessage(conversationId, messageText) {
  const res = await fetch(`${BASE_URL}/conversations/${conversationId}/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ message_text: messageText }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to send message.');
  return data.message;
}
