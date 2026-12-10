import { Router } from 'express';
import { authenticateAdmin } from '../../middleware/admin.middleware.js';
import { getDashboard } from './adminDashboard.repository.js';

const router = Router();
router.use(authenticateAdmin);

router.get('/', async (req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store');
    res.json({ success: true, dashboard: await getDashboard() });
  } catch (err) {
    next(err);
  }
});

export default router;
