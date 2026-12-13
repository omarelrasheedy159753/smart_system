import { Router } from 'express';
import pool from '../../../shared/config/db.js';
import { authenticateProvider } from '../../middleware/provider.middleware.js';

const router = Router();

router.get('/', authenticateProvider, async (req, res, next) => {
  try {
    // Read existing inbox and booking state without marking anything as seen.
    const { rows: [counts] } = await pool.query(`
      SELECT
        (SELECT count(*)::int FROM service_bookings b
          JOIN service_slots s ON s.slot_id = b.slot_id
          JOIN provider_services p ON p.provider_service_id = s.provider_service_id
          WHERE p.provider_id = $1 AND b.status = 'pending') AS pending_bookings,
        (SELECT count(*)::int FROM messages m
          WHERE m.sender_role <> 'provider' AND m.read_at IS NULL
            AND EXISTS (SELECT 1 FROM complaints c
              WHERE c.conversation_id = m.conversation_id AND c.provider_id = $1)) AS citizen_messages,
        (SELECT count(*)::int FROM admin_provider_messages
          WHERE provider_id = $1 AND sender_role = 'admin' AND read_at IS NULL) AS admin_messages,
        (SELECT count(*)::int FROM employee_chat_messages m
          JOIN employee_chats c ON c.chat_id = m.chat_id
          WHERE c.provider_id = $1 AND m.sender_role = 'employee' AND m.read_at IS NULL) AS employee_messages
    `, [req.provider.id]);
    res.set('Cache-Control', 'no-store').json({ success: true, counts });
  } catch (err) {
    next(err);
  }
});

export default router;
