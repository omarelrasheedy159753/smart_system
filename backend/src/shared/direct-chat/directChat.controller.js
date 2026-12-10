// shared/direct-chat/directChat.controller.js — HTTP handlers.
// `role` is 'provider' or 'employee'; each portal mounts the same chat endpoints for itself.
import { handle } from '../utils/http.js';
import * as service from './directChat.service.js';

export function chatController(role) {
  const scope = (req) => (role === 'provider'
    ? { role, providerId: req.provider.id }
    : { role, providerId: req.employee.provider_id, employeeId: req.employee.employee_id });
  return {
    list: handle((req) => service.listChats(scope(req))),
    providers: handle(() => service.listProviders()),
    open: handle((req) => service.openChat(scope(req), req.body)),
    messages: handle((req) => service.listMessages(scope(req), req.params.id, req.query.limit)),
    send: handle((req) => service.sendMessage(scope(req), req.params.id, req.body), 201),
    read: handle((req) => service.markRead(scope(req), req.params.id, req.body?.message_ids)),
  };
}
