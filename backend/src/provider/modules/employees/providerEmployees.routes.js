import { Router } from 'express';
import { authenticateProvider } from '../../middleware/provider.middleware.js';
import * as service from './providerEmployees.service.js';

const router = Router();
router.use(authenticateProvider);
const handle = (operation) => async (req, res, next) => {
  try { await operation(req, res); } catch (err) { next(err); }
};
router.get('/', handle(async (req, res) => {
  res.json({ success: true, ...await service.listEmployees(req.provider.id) });
}));
router.get('/:id', handle(async (req, res) => {
  res.json({ success: true, employee: await service.getEmployee(req.provider.id, req.params.id) });
}));
router.post('/', handle(async (req, res) => {
  res.status(201).json({ success: true, employee: await service.addEmployee(req.provider.id, req.body) });
}));
router.put('/:id', handle(async (req, res) => {
  res.json({ success: true, employee: await service.editEmployee(req.provider.id, req.params.id, req.body) });
}));
router.delete('/:id', handle(async (req, res) => {
  await service.removeEmployee(req.provider.id, req.params.id);
  res.json({ success: true, message: 'Employee removed from the directory.' });
}));

export default router;
