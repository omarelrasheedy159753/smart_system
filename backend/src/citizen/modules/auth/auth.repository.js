import { randomUUID } from 'node:crypto';
import { mkdir, writeFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import pool from '../../../shared/config/db.js';
import { uploadRoot } from '../../../shared/modules/issue-images/issueImages.js';

export async function findCitizenByEmail(email) {
  const query = 'SELECT * FROM citizens WHERE email = $1';
  const result = await pool.query(query, [email]);
  return result.rows[0] || null; // return the citizen or null if not found
}

export async function findCitizenById(id) {
  const query = `
    SELECT citizen_id, full_name, email, unit_number, phone, profile_settings
    FROM citizens
    WHERE citizen_id = $1
  `;
  const result = await pool.query(query, [id]);
  return result.rows[0] || null;
}

export async function nationalIdInUse(nationalId) {
  const { rows } = await pool.query(
    "SELECT 1 FROM citizens WHERE national_id_number = $1 AND account_status <> 'rejected'", [nationalId]);
  return rows.length > 0;
}

// Citizen row + national ID scan in one transaction. A rejected application with the same
// e-mail is replaced so the person can apply again.
export async function createPendingCitizen(c, file) {
  const relative = `citizen-ids/${randomUUID()}.${file.ext}`;
  const full = path.join(uploadRoot(), relative);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, file.buffer, { flag: 'wx' });

  const client = await pool.connect();
  let oldFiles = [];
  try {
    await client.query('BEGIN');
    if (c.replaceRejectedId) {
      const docs = await client.query('SELECT storage_path FROM citizen_documents WHERE citizen_id = $1', [c.replaceRejectedId]);
      oldFiles = docs.rows.map((d) => d.storage_path);
      await client.query("DELETE FROM citizens WHERE citizen_id = $1 AND account_status = 'rejected'", [c.replaceRejectedId]);
    }
    const { rows } = await client.query(`
      INSERT INTO citizens (full_name, email, password_hash, unit_number, phone, national_id_number, account_status, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, 'pending', NOW())
      RETURNING citizen_id, full_name, email, unit_number, phone, account_status, created_at`,
    [c.full_name, c.email, c.password_hash, c.unit_number, c.phone, c.national_id_number]);
    await client.query(`
      INSERT INTO citizen_documents (citizen_id, document_type, document_side, storage_path, original_filename, mime_type, file_size_bytes)
      VALUES ($1, 'national_id', 'single', $2, $3, $4, $5)`,
    [rows[0].citizen_id, relative, file.originalName, file.mime, file.buffer.length]);
    await client.query('COMMIT');
    await Promise.all(oldFiles.map((p) => unlink(path.resolve(uploadRoot(), p)).catch(() => {})));
    return rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    await unlink(full).catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}
