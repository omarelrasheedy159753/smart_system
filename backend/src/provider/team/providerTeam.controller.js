// provider/team/providerTeam.controller.js — HTTP handlers
import { handle } from '../../shared/utils/http.js';
import * as service from './providerTeam.service.js';

const pid = (req) => req.provider.id;

// Complaints raised by employees
export const listComplaints = handle((req) => service.listComplaints(pid(req)));
export const addComplaint = handle(async (req) => ({ complaint: await service.addComplaint(pid(req), req.body) }), 201);
export const respond = handle(async (req) => ({ complaint: await service.respond(pid(req), req.params.id, req.body) }));

// Channels and messages
export const listChannels = handle(async (req) => ({ channels: await service.listChannels(pid(req)) }));
export const addChannel = handle(async (req) => ({ channels: await service.addChannel(pid(req), req.body) }), 201);
export const removeChannel = handle(async (req) => {
  await service.removeChannel(pid(req), req.params.id);
  return { message: 'Channel deleted.' };
});
export const listMessages = handle((req) => service.listMessages(pid(req), req.params.id));
export const postMessage = handle(async (req) => ({ message: await service.postMessage(pid(req), req.params.id, req.body) }), 201);

// Announcements
export const listAnnouncements = handle(async (req) => ({ announcements: await service.listAnnouncements(pid(req)) }));
export const addAnnouncement = handle(async (req) => ({ announcement: await service.addAnnouncement(pid(req), req.body) }), 201);
export const pinAnnouncement = handle(async (req) => ({ announcement: await service.pinAnnouncement(pid(req), req.params.id, req.body) }));
export const removeAnnouncement = handle(async (req) => {
  await service.removeAnnouncement(pid(req), req.params.id);
  return { message: 'Announcement deleted.' };
});
