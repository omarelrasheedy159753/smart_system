// provider/admin-messages/providerAdminMessages.controller.js — HTTP handlers
import { handle } from '../../shared/utils/http.js';
import * as service from '../../shared/admin-provider-messages/adminProviderMessages.service.js';

export const unread = handle((req) => service.providerUnread(req.provider.id));
export const thread = handle((req) => service.providerThread(req.provider.id));
export const send = handle((req) => service.providerSend(req.provider.id, req.body), 201);
