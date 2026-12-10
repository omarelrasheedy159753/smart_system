// shared/complaints/complaints.controller.js — HTTP handlers for citizen complaints.
// The citizen, provider and admin portals each mount these on their own routes.
import { handle } from '../utils/http.js';
import * as service from './complaints.service.js';

// ---- citizen ----
export const citizen = {
  recipients: handle(() => service.listRecipients()),
  list: handle(async (req) => ({ complaints: await service.listForCitizen(req.user.id) })),
  create: handle(async (req) => ({ complaint: await service.createForCitizen(req.user.id, req.body) }), 201),
  thread: handle((req) => service.threadForCitizen(req.user.id, req.params.id)),
  reply: handle((req) => service.citizenReply(req.user.id, req.params.id, req.body), 201),
};

// ---- provider and admin: the same endpoints; `owner` picks which complaints they may see ----
export function staff(role, owner) {
  return {
    list: handle((req) => service.listForStaff(role, owner(req))),
    thread: handle((req) => service.threadForStaff(role, owner(req), req.params.id)),
    reply: handle((req) => service.staffReply(role, owner(req), req.params.id, req.body), 201),
    setStatus: handle(async (req) => ({ complaint: await service.staffSetStatus(role, owner(req), req.params.id, req.body) })),
  };
}

// ---- admin only: start a conversation with any citizen ----
export const adminCitizens = {
  list: handle(async () => ({ citizens: await service.listCitizensForAdmin() })),
  start: handle(async (req) => ({
    complaint: await service.startCitizenConversation(req.admin.id, req.params.citizenId, req.body),
  }), 201),
};
