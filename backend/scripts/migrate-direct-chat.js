import { readFile } from 'node:fs/promises';
import pool from '../src/shared/config/db.js';
try {
  await pool.query(await readFile(new URL('../../provider-portal/database/migrations/013_employee_direct_chat.sql', import.meta.url), 'utf8'));
  console.log('Private employee chats and read receipts are ready.');
} catch (err) { console.error('Chat migration failed:', err.message); process.exitCode = 1; }
finally { await pool.end(); }
