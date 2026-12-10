// shared/direct-chat/directChat.routes.js
//   /api/provider/team/direct-chats   provider side (chatRoutes('provider'))
//   /api/employee/chats               employee side (chatRoutes('employee'))
import { Router } from 'express';
import { chatController } from './directChat.controller.js';

export function chatRoutes(role) {
  const controller = chatController(role);
  const router = Router();
  router.get('/', controller.list);
  if (role === 'employee') router.get('/providers', controller.providers);
  router.post('/', controller.open);
  router.get('/:id/messages', controller.messages);
  router.post('/:id/messages', controller.send);
  router.post('/:id/read', controller.read);
  return router;
}
