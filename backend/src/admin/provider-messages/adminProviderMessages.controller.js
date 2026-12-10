// admin/provider-messages/adminProviderMessages.controller.js — HTTP handlers
import { handle, parseId } from '../../shared/utils/http.js';
import * as service from '../../shared/admin-provider-messages/adminProviderMessages.service.js';

export const list = handle(() => service.listThreads());
export const open = handle((req) => service.openThread(parseId(req.params.providerId, 'Provider')));
export const send = handle((req) => service.adminSend(parseId(req.params.providerId, 'Provider'), req.admin.id, req.body), 201);
