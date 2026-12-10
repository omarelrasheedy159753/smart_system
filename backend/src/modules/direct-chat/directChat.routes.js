import { Router } from 'express';
import { AppError } from '../../middleware/error.middleware.js';
import * as repo from './directChat.repository.js';

function id(value, label = 'Conversation') {
  const number = Number(value);
  if (!Number.isInteger(number) || number <= 0 || number > 2147483647) throw new AppError(`${label} not found.`, 404);
  return number;
}

export function chatRoutes(role) {
  const router = Router();
  const scope = (req) => role === 'provider' ? { role, providerId: req.provider.id }
    : { role, providerId: req.employee.provider_id, employeeId: req.employee.employee_id };
  const handle = (fn) => async (req, res, next) => { try { await fn(req, res); } catch (err) { next(err); } };
  async function ownChat(req) {
    const chat = await repo.findChat(scope(req), id(req.params.id));
    if (!chat) throw new AppError('Conversation not found.', 404);
    return chat;
  }
  router.get('/', handle(async (req, res) => { res.json({ success: true, chats: await repo.listChats(scope(req)) }); }));
  if (role === 'employee') {
    router.get('/providers', handle(async (req, res) => {
      res.json({ success: true, providers: await repo.listProviders() });
    }));
  }
  router.post('/', handle(async (req, res) => {
    const actor = scope(req);
    const employeeId = role === 'employee' ? actor.employeeId : id(req.body?.employee_id, 'Employee');
    const providerId = role === 'employee' && req.body?.provider_id !== undefined
      ? id(req.body.provider_id, 'Provider') : actor.providerId;
    const chatId = await repo.openChat(providerId, employeeId, role === 'employee');
    if (!chatId) throw new AppError(role === 'employee' ? 'Provider not found.' : 'Choose an active employee from your own team.', 404);
    res.json({ success: true, chat: await repo.findChat(actor, chatId) });
  }));
  router.get('/:id/messages', handle(async (req, res) => {
    const chat = await ownChat(req);
    const limit = req.query.limit === undefined ? 100 : Number(req.query.limit);
    if (!Number.isInteger(limit) || limit < 1 || limit > 500) throw new AppError('Message limit must be from 1 to 500.', 400);
    res.json({ success: true, chat, messages: await repo.listMessages(chat.chat_id, limit) });
  }));
  router.post('/:id/messages', handle(async (req, res) => {
    const chat = await ownChat(req);
    const body = typeof req.body?.body === 'string' ? req.body.body.trim() : '';
    if (!body || body.length > 4000) throw new AppError('Enter a message of 1 to 4,000 characters.', 400);
    const clientId = req.body?.client_message_id ?? null;
    if (clientId !== null && (typeof clientId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(clientId))) {
      throw new AppError('Choose a valid message identifier.', 400);
    }
    const message = await repo.sendMessage(scope(req), chat.chat_id, body, clientId);
    if (!message) throw new AppError('This employee account is no longer active.', 409);
    res.status(201).json({ success: true, message });
  }));
  router.post('/:id/read', handle(async (req, res) => {
    const chat = await ownChat(req);
    const ids = req.body?.message_ids;
    if (!Array.isArray(ids) || ids.length > 500 || ids.some((value) => !Number.isInteger(value) || value <= 0 || value > 2147483647)) {
      throw new AppError('Choose valid messages to mark as seen.', 400);
    }
    res.json({ success: true, receipts: await repo.markRead(scope(req), chat.chat_id, [...new Set(ids)]) });
  }));
  return router;
}
