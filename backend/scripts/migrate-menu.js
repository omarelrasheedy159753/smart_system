import { readFile } from 'node:fs/promises';
import pool from '../src/shared/config/db.js';

try {
  const sql = await readFile(new URL('../../citizen-portal/database/migrations/003_menu_items.sql', import.meta.url), 'utf8');
  await pool.query(sql);
  console.log('Menu migration applied. Existing menu items are preserved.');
} catch (err) {
  console.error('Menu migration failed:', err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
