// shared/modules/receipts/receipts.routes.js — single delivery endpoint for all 4 portals
import { Router } from 'express';
import { AppError } from '../../middleware/error.middleware.js';
import { authenticate } from '../../../citizen/middleware/auth.middleware.js';
import { authenticateProvider } from '../../../provider/middleware/provider.middleware.js';
import { authenticateAdmin } from '../../../admin/middleware/admin.middleware.js';
import { authenticateEmployee } from '../../../employee/middleware/employee.middleware.js';
import * as complaintsRepo from '../complaints/complaints.repository.js';
import * as directChatRepo from '../direct-chat/directChat.repository.js';
import { markDelivered as markAdminProviderDelivered } from '../admin-provider-messages/adminProviderMessages.repository.js';

const router = Router();

const ROLE_MIDDLEWARE = {
  citizen: authenticate,
  provider: authenticateProvider,
  admin: authenticateAdmin,
  employee: authenticateEmployee,
};

function authenticateRole(req, res, next) {
  const role = req.body?.role;
  const mw = ROLE_MIDDLEWARE[role];
  if (!mw) return next(new AppError('Invalid portal role.', 400));
  return mw(req, res, next);
}

// Called by startPortalReceiptSync(role) while a portal tab is open and active
router.post('/deliver', authenticateRole, async (req, res, next) => {
  try {
    const { role } = req.body;
    if (role === 'citizen') {
      await complaintsRepo.markDelivered('citizen', req.user.id);
    } else if (role === 'provider') {
      await Promise.all([
        complaintsRepo.markDelivered('provider', req.provider.id),
        directChatRepo.markDelivered({ role: 'provider', providerId: req.provider.id }),
        markAdminProviderDelivered('provider', req.provider.id),
      ]);
    } else if (role === 'admin') {
      await Promise.all([
        complaintsRepo.markDelivered('admin', req.admin.id),
        markAdminProviderDelivered('admin'),
      ]);
    } else if (role === 'employee') {
      await directChatRepo.markDelivered({
        role: 'employee',
        providerId: req.employee.provider_id,
        employeeId: req.employee.employee_id,
      });
    }
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;
