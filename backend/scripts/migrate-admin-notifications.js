import { readFile } from 'node:fs/promises';
import pool from '../src/shared/config/db.js';

try {
  const sql = await readFile(new URL('../../admin-portal/database/migrations/004_admin_notifications.sql', import.meta.url), 'utf8');
  await pool.query(sql);
  console.log('Admin notifications and event triggers are ready.');
} catch (err) {
  console.error('Notification migration failed:', err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
