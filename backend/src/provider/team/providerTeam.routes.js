// provider/team/providerTeam.routes.js — /api/provider/team
import { Router } from 'express';
import { authenticateProvider } from '../middleware/provider.middleware.js';
import { chatRoutes } from '../../shared/direct-chat/directChat.routes.js';
import * as controller from './providerTeam.controller.js';

const router = Router();
router.use(authenticateProvider);
router.use('/direct-chats', chatRoutes('provider'));

// Complaints raised by employees
router.get('/complaints', controller.listComplaints);
router.post('/complaints', controller.addComplaint);
router.put('/complaints/:id', controller.respond);

// Channels and messages
router.get('/channels', controller.listChannels);
router.post('/channels', controller.addChannel);
router.delete('/channels/:id', controller.removeChannel);
router.get('/channels/:id/messages', controller.listMessages);
router.post('/channels/:id/messages', controller.postMessage);

// Announcements
router.get('/announcements', controller.listAnnouncements);
router.post('/announcements', controller.addAnnouncement);
router.patch('/announcements/:id', controller.pinAnnouncement);
router.delete('/announcements/:id', controller.removeAnnouncement);

export default router;
