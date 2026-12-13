// modules/provider-issues/providerIssues.routes.js — /api/provider/issues
import { Router } from 'express';
import { authenticateProvider } from '../../middleware/provider.middleware.js';
import * as service from './providerIssues.service.js';

const router = Router();
router.use(authenticateProvider);

const handle = (fn) => async (req, res, next) => {
  try { res.json({ success: true, ...(await fn(req)) }); } catch (err) { next(err); }
};

router.get('/', handle(async (req) => ({ issues: await service.listIssues(req.provider.id, req.query) })));
router.get('/availability', handle(async (req) => ({ employees: await service.getAvailability(req.provider.id, req.query) })));
router.get('/:id', handle(async (req) => ({ issue: await service.getIssue(req.provider.id, req.params.id) })));
router.get('/:id/images/:imageId', async (req, res, next) => {
  try { await service.sendFile(req.provider.id, req.params.id, req.params.imageId, res); } catch (err) { next(err); }
});
router.post('/:id/assign', handle(async (req) => ({ issue: await service.assignIssue(req.provider.id, req.params.id, req.body) })));

export default router;
