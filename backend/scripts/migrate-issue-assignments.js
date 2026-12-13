import { readFile } from 'node:fs/promises';
import pool from '../src/shared/config/db.js';
try {
  await pool.query(await readFile(new URL('../../provider-portal/database/migrations/016_issue_assignments.sql', import.meta.url), 'utf8'));
  console.log('Issue assignments and employee schedules are ready.');
} catch (err) { console.error('Issue assignment migration failed:', err.message); process.exitCode = 1; }
finally { await pool.end(); }
