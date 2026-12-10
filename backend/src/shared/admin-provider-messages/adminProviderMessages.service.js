// shared/admin-provider-messages/adminProviderMessages.service.js
import { AppError } from '../middleware/error.middleware.js';
import * as repo from './adminProviderMessages.repository.js';

export const markDelivered = repo.markDelivered;

function messageText(body) {
  const text = typeof body?.message_text === 'string' ? body.message_text.trim() : '';
  if (!text || text.length > 4000) throw new AppError('Enter a message of 1 to 4,000 characters.', 400);
  return text;
}

async function requireProvider(id) {
  const provider = await repo.findProvider(id);
  if (!provider) throw new AppError('Provider not found.', 404);
  return provider;
}

// ---------- admin side ----------

// Providers without a thread yet can be contacted too
export async function listThreads() {
  await repo.markDelivered('admin');
  const providers = await repo.listThreads();
  return { providers, unread: providers.reduce((sum, p) => sum + p.unread_count, 0) };
}

export async function openThread(providerId) {
  const provider = await requireProvider(providerId);
  await repo.markRead(provider.provider_id, 'admin');
  return { provider, messages: await repo.listMessages(provider.provider_id) };
}

export async function adminSend(providerId, adminId, body) {
  const provider = await requireProvider(providerId);
  const text = messageText(body);
  await repo.markRead(provider.provider_id, 'admin');
  return { message: await repo.addMessage(provider.provider_id, 'admin', adminId, text) };
}

// ---------- provider side ----------

// Badge count without marking anything as read
export async function providerUnread(providerId) {
  return { unread: await repo.countUnreadForProvider(providerId) };
}

export async function providerThread(providerId) {
  await repo.markRead(providerId, 'provider');
  return { messages: await repo.listMessages(providerId) };
}

export async function providerSend(providerId, body) {
  const text = messageText(body);
  await repo.markRead(providerId, 'provider');
  return { message: await repo.addMessage(providerId, 'provider', null, text) };
}
