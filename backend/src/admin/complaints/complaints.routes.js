// admin/complaints/complaints.routes.js — /api/admin/complaints
// Complaints addressed to the city administration, plus starting a chat with any citizen.
import { Router } from 'express';
import { authenticateAdmin } from '../middleware/admin.middleware.js';
import { staff, adminCitizens } from '../../shared/complaints/complaints.controller.js';

const controller = staff('admin', (req) => req.admin.id);
const router = Router();
router.use(authenticateAdmin);

router.get('/citizens', adminCitizens.list);
router.post('/citizens/:citizenId/messages', adminCitizens.start);
router.get('/', controller.list);
router.get('/:id', controller.thread);
router.post('/:id/messages', controller.reply);
router.patch('/:id/status', controller.setStatus);

export default router;
