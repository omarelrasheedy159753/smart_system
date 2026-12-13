// modules/provider-team/providerTeam.routes.js — /api/provider/team
import { Router } from 'express';
import { authenticateProvider } from '../../middleware/provider.middleware.js';
import * as service from './providerTeam.service.js';
import { chatRoutes } from '../../../shared/modules/direct-chat/directChat.routes.js';

const router = Router();
router.use(authenticateProvider);
router.use('/direct-chats', chatRoutes('provider'));

const handle = (fn, status = 200) => async (req, res, next) => {
  try { res.status(status).json({ success: true, ...(await fn(req)) }); } catch (err) { next(err); }
};
const pid = (req) => req.provider.id;

// Complaints raised by employees
router.get('/complaints', handle(async (req) => service.listComplaints(pid(req))));
router.post('/complaints', handle(async (req) => ({ complaint: await service.addComplaint(pid(req), req.body) }), 201));
router.put('/complaints/:id', handle(async (req) => ({ complaint: await service.respond(pid(req), req.params.id, req.body) })));

// Channels and messages
router.get('/channels', handle(async (req) => ({ channels: await service.listChannels(pid(req)) })));
router.post('/channels', handle(async (req) => ({ channels: await service.addChannel(pid(req), req.body) }), 201));
router.delete('/channels/:id', handle(async (req) => {
  await service.removeChannel(pid(req), req.params.id);
  return { message: 'Channel deleted.' };
}));
router.get('/channels/:id/messages', handle(async (req) => service.listMessages(pid(req), req.params.id)));
router.post('/channels/:id/messages', handle(async (req) => ({ message: await service.postMessage(pid(req), req.params.id, req.body) }), 201));

// Announcements
router.get('/announcements', handle(async (req) => ({ announcements: await service.listAnnouncements(pid(req)) })));
router.post('/announcements', handle(async (req) => ({ announcement: await service.addAnnouncement(pid(req), req.body) }), 201));
router.patch('/announcements/:id', handle(async (req) => ({ announcement: await service.pinAnnouncement(pid(req), req.params.id, req.body) })));
router.delete('/announcements/:id', handle(async (req) => {
  await service.removeAnnouncement(pid(req), req.params.id);
  return { message: 'Announcement deleted.' };
}));

export default router;
