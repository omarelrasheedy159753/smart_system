// modules/messages/messages.service.js — business logic for messaging
import { AppError } from '../../middleware/error.middleware.js';
import * as repo from './messages.repository.js';

// Get all conversations belonging to the authenticated citizen
export async function getConversations(citizenId) {
  // Ensure the citizen has welcome threads if new
  await repo.seedDefaultConversationsForCitizen(citizenId);
  return await repo.findConversationsByCitizen(citizenId);
}

// Get message history for a conversation after verifying ownership
export async function getConversationMessages(conversationId, citizenId) {
  const conversation = await repo.findConversationById(conversationId);
  if (!conversation) {
    throw new AppError('Conversation not found.', 404);
  }

  // Security check: only the citizen who owns this conversation can read it
  if (conversation.citizen_id !== citizenId) {
    throw new AppError('Access denied. You are not a participant in this conversation.', 403);
  }

  // Mark incoming messages as read
  await repo.markMessagesAsRead(conversationId, 'citizen');

  const messages = await repo.findMessagesByConversation(conversationId);
  return { conversation, messages };
}

// Send a message as a citizen
export async function sendCitizenMessage({ conversationId, citizenId, message_text }) {
  if (!message_text || !message_text.trim()) {
    throw new AppError('Message cannot be empty.', 400);
  }

  const conversation = await repo.findConversationById(conversationId);
  if (!conversation) {
    throw new AppError('Conversation not found.', 404);
  }

  if (conversation.citizen_id !== citizenId) {
    throw new AppError('Access denied. You cannot post in this conversation.', 403);
  }

  const message = await repo.createMessage({
    conversation_id: conversationId,
    sender_role: 'citizen',
    message_text: message_text.trim(),
  });

  return message;
}
