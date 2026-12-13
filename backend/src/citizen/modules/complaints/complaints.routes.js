// /api/complaints — a citizen's own complaints
import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { handle } from '../../../shared/modules/complaints/complaints.routes.js';
import * as service from '../../../shared/modules/complaints/complaints.service.js';

const citizenComplaintsRoutes = Router();
citizenComplaintsRoutes.use(authenticate);
citizenComplaintsRoutes.get('/recipients', handle(() => service.listRecipients()));
citizenComplaintsRoutes.get('/', handle(async (req) => ({ complaints: await service.listForCitizen(req.user.id) })));
citizenComplaintsRoutes.post('/', handle(async (req) => ({ complaint: await service.createForCitizen(req.user.id, req.body) }), 201));
citizenComplaintsRoutes.get('/:id', handle((req) => service.threadForCitizen(req.user.id, req.params.id)));
citizenComplaintsRoutes.post('/:id/messages', handle((req) => service.citizenReply(req.user.id, req.params.id, req.body), 201));

export default citizenComplaintsRoutes;
