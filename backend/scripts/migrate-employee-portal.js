import { readFile } from 'node:fs/promises';
import pool from '../src/shared/config/db.js';
try {
  for (const file of ['010_provider_employees.sql', '011_employee_work.sql', '012_employee_portal.sql', '013_employee_direct_chat.sql']) {
    await pool.query(await readFile(new URL(`../../provider-portal/database/migrations/${file}`, import.meta.url), 'utf8'));
  }
  console.log('Employee accounts, tasks and booking assignments are ready.');
} catch (err) { console.error('Employee portal migration failed:', err.message); process.exitCode = 1; }
finally { await pool.end(); }
