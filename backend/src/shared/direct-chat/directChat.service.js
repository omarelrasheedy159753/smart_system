// shared/direct-chat/directChat.service.js — direct chat between a provider and its employees
import { AppError } from '../middleware/error.middleware.js';
import * as repo from './directChat.repository.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function parseId(value, label = 'Conversation') {
  const number = Number(value);
  if (!Number.isInteger(number) || number <= 0 || number > 2147483647) throw new AppError(`${label} not found.`, 404);
  return number;
}

// `scope` says who is asking: { role, providerId } or { role: 'employee', providerId, employeeId }
async function ownChat(scope, chatId) {
  const chat = await repo.findChat(scope, parseId(chatId));
  if (!chat) throw new AppError('Conversation not found.', 404);
  return chat;
}

export async function listChats(scope) {
  return { chats: await repo.listChats(scope) };
}

export async function listProviders() {
  return { providers: await repo.listProviders() };
}

export async function openChat(scope, body) {
  const isEmployee = scope.role === 'employee';
  const employeeId = isEmployee ? scope.employeeId : parseId(body?.employee_id, 'Employee');
  const providerId = isEmployee && body?.provider_id !== undefined ? parseId(body.provider_id, 'Provider') : scope.providerId;
  const chatId = await repo.openChat(providerId, employeeId, isEmployee);
  if (!chatId) throw new AppError(isEmployee ? 'Provider not found.' : 'Choose an active employee from your own team.', 404);
  return { chat: await repo.findChat(scope, chatId) };
}

export async function listMessages(scope, chatId, limitValue) {
  const chat = await ownChat(scope, chatId);
  const limit = limitValue === undefined ? 100 : Number(limitValue);
  if (!Number.isInteger(limit) || limit < 1 || limit > 500) throw new AppError('Message limit must be from 1 to 500.', 400);
  return { chat, messages: await repo.listMessages(chat.chat_id, limit) };
}

export async function sendMessage(scope, chatId, payload) {
  const chat = await ownChat(scope, chatId);
  const body = typeof payload?.body === 'string' ? payload.body.trim() : '';
  if (!body || body.length > 4000) throw new AppError('Enter a message of 1 to 4,000 characters.', 400);
  const clientId = payload?.client_message_id ?? null;
  if (clientId !== null && (typeof clientId !== 'string' || !UUID.test(clientId))) {
    throw new AppError('Choose a valid message identifier.', 400);
  }
  const message = await repo.sendMessage(scope, chat.chat_id, body, clientId);
  if (!message) throw new AppError('This employee account is no longer active.', 409);
  return { message };
}

export async function markRead(scope, chatId, ids) {
  const chat = await ownChat(scope, chatId);
  if (!Array.isArray(ids) || ids.length > 500 || ids.some((value) => !Number.isInteger(value) || value <= 0 || value > 2147483647)) {
    throw new AppError('Choose valid messages to mark as seen.', 400);
  }
  return { receipts: await repo.markRead(scope, chat.chat_id, [...new Set(ids)]) };
}
