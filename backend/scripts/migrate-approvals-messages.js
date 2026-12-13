import { readFile } from 'node:fs/promises';
import pool from '../src/shared/config/db.js';
try {
  await pool.query(await readFile(new URL('../../admin-portal/database/migrations/003_citizen_approval_and_provider_messages.sql', import.meta.url), 'utf8'));
  console.log('Citizen approvals and admin-provider messages are ready.');
} catch (err) { console.error('Migration failed:', err.message); process.exitCode = 1; }
finally { await pool.end(); }
