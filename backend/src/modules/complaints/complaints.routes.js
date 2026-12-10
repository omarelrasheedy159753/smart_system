// modules/complaints/complaints.routes.js
//   /api/complaints                    citizen
//   /api/provider/citizen-complaints   provider (complaints sent to that provider)
//   /api/admin/complaints              city administration
import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authenticateProvider } from '../../middleware/provider.middleware.js';
import { authenticateAdmin } from '../../middleware/admin.middleware.js';
import * as service from './complaints.service.js';

const handle = (fn, status = 200) => async (req, res, next) => {
  try { res.status(status).json({ success: true, ...(await fn(req)) }); } catch (err) { next(err); }
};

export const citizenComplaintsRoutes = Router();
citizenComplaintsRoutes.use(authenticate);
citizenComplaintsRoutes.get('/recipients', handle(() => service.listRecipients()));
citizenComplaintsRoutes.get('/', handle(async (req) => ({ complaints: await service.listForCitizen(req.user.id) })));
citizenComplaintsRoutes.post('/', handle(async (req) => ({ complaint: await service.createForCitizen(req.user.id, req.body) }), 201));
citizenComplaintsRoutes.get('/:id', handle((req) => service.threadForCitizen(req.user.id, req.params.id)));
citizenComplaintsRoutes.post('/:id/messages', handle((req) => service.citizenReply(req.user.id, req.params.id, req.body), 201));

// Same endpoints for providers and admins; `owner` picks which complaints they may see
function staffRoutes(role, authenticateStaff, owner) {
  const router = Router();
  router.use(authenticateStaff);
  if (role === 'admin') {
    router.get('/citizens', handle(async () => ({ citizens: await service.listCitizensForAdmin() })));
    router.post('/citizens/:citizenId/messages', handle(async (req) => ({
      complaint: await service.startCitizenConversation(owner(req), req.params.citizenId, req.body),
    }), 201));
  }
  router.get('/', handle((req) => service.listForStaff(role, owner(req))));
  router.get('/:id', handle((req) => service.threadForStaff(role, owner(req), req.params.id)));
  router.post('/:id/messages', handle((req) => service.staffReply(role, owner(req), req.params.id, req.body), 201));
  router.patch('/:id/status', handle(async (req) => ({ complaint: await service.staffSetStatus(role, owner(req), req.params.id, req.body) })));
  return router;
}

export const providerComplaintsRoutes = staffRoutes('provider', authenticateProvider, (req) => req.provider.id);
export const adminComplaintsRoutes = staffRoutes('admin', authenticateAdmin, (req) => req.admin.id);
