// admin/auth/adminAuth.repository.js
import pool from '../../config/db.js';

export async function findByEmail(email) {
  const { rows } = await pool.query(
    'SELECT admin_id, full_name, email, password_hash FROM admins WHERE lower(email) = lower($1)', [email]);
  return rows[0] || null;
}

export async function findById(id) {
  const { rows } = await pool.query(
    'SELECT admin_id, full_name, email, password_hash FROM admins WHERE admin_id = $1', [id]);
  return rows[0] || null;
}
