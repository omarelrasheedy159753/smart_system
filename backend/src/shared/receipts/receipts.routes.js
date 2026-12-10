// shared/receipts/receipts.routes.js — single delivery endpoint for all 4 portals (/api/receipts)
import { Router } from 'express';
import { AppError } from '../middleware/error.middleware.js';
import { authenticate } from '../../citizen/middleware/auth.middleware.js';
import { authenticateProvider } from '../../provider/middleware/provider.middleware.js';
import { authenticateAdmin } from '../../admin/middleware/admin.middleware.js';
import { authenticateEmployee } from '../../employee/middleware/employee.middleware.js';
import * as controller from './receipts.controller.js';

const router = Router();

const ROLE_MIDDLEWARE = {
  citizen: authenticate,
  provider: authenticateProvider,
  admin: authenticateAdmin,
  employee: authenticateEmployee,
};

// The portal says who it is in the body; that portal's own authentication then applies
function authenticateRole(req, res, next) {
  const mw = ROLE_MIDDLEWARE[req.body?.role];
  if (!mw) return next(new AppError('Invalid portal role.', 400));
  return mw(req, res, next);
}

router.post('/deliver', authenticateRole, controller.deliver);

export default router;
