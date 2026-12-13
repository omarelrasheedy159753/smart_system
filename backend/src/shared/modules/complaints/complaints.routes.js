// Shared complaint helpers. Each portal mounts its own router with its own authentication:
//   citizen/modules/complaints/complaints.routes.js    /api/complaints
//   provider/modules/complaints/complaints.routes.js   /api/provider/citizen-complaints   (complaints sent to that provider)
//   admin/modules/complaints/complaints.routes.js      /api/admin/complaints              (city administration)
import { Router } from 'express';
import * as service from './complaints.service.js';

export const handle = (fn, status = 200) => async (req, res, next) => {
  try { res.status(status).json({ success: true, ...(await fn(req)) }); } catch (err) { next(err); }
};

// Same endpoints for providers and admins; `owner` picks which complaints they may see
export function staffRoutes(role, authenticateStaff, owner) {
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
