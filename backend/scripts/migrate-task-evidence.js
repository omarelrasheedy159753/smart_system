import { readFile } from 'node:fs/promises';
import pool from '../src/shared/config/db.js';
try {
  await pool.query(await readFile(new URL('../../provider-portal/database/migrations/019_task_evidence.sql', import.meta.url), 'utf8'));
  console.log('Task completion evidence table is ready.');
} catch (err) { console.error('Task evidence migration failed:', err.message); process.exitCode = 1; }
finally { await pool.end(); }
