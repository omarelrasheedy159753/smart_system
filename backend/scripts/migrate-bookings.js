import { readFile } from 'node:fs/promises';
import pool from '../src/shared/config/db.js';

try {
  const sql = await readFile(new URL('../../provider-portal/database/migrations/009_service_bookings.sql', import.meta.url), 'utf8');
  await pool.query(sql);
  console.log('Booking migration applied. Existing appointments are preserved.');
} catch (err) {
  console.error('Booking migration failed:', err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
