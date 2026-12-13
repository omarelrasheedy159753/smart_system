import { readFile } from 'node:fs/promises';
import pool from '../src/shared/config/db.js';

try {
  const sql = await readFile(new URL('../../provider-portal/database/migrations/010_provider_employees.sql', import.meta.url), 'utf8');
  await pool.query(sql);
  console.log('Employee directory migration applied. Existing employee records are preserved.');
} catch (err) {
  console.error('Employee directory migration failed:', err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
