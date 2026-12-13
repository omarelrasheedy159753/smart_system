// modules/messages/messages.controller.js — HTTP handlers for messages
import * as messagesService from './messages.service.js';

// GET /api/messages/conversations
export async function listConversations(req, res, next) {
  try {
    const conversations = await messagesService.getConversations(req.user.id);
    res.status(200).json({
      success: true,
      conversations,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/messages/conversations/:id
export async function getConversation(req, res, next) {
  try {
    const conversationId = Number(req.params.id);
    const data = await messagesService.getConversationMessages(conversationId, req.user.id);
    res.status(200).json({
      success: true,
      ...data,
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/messages/conversations/:id/send
export async function sendMessage(req, res, next) {
  try {
    const conversationId = Number(req.params.id);
    const { message_text } = req.body;
    const message = await messagesService.sendCitizenMessage({
      conversationId,
      citizenId: req.user.id,
      message_text,
    });

    res.status(201).json({
      success: true,
      message,
    });
  } catch (err) {
    next(err);
  }
}
