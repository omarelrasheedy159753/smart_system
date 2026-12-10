// admin/notifications/adminNotifications.controller.js — HTTP handlers
import { handle } from '../../shared/utils/http.js';
import * as service from './adminNotifications.service.js';

export const unread = handle((req) => service.unread(req.admin.id));
export const list = handle((req) => service.list(req.admin.id, req.query));
export const markAllRead = handle((req) => service.markAllRead(req.admin.id));
export const markRead = handle((req) => service.markRead(req.admin.id, req.params.id));
