import pool from '../../config/db.js';

export async function findCitizenByEmail(email) {
  const query = 'SELECT * FROM citizens WHERE email = $1';
  const result = await pool.query(query, [email]);
  return result.rows[0] || null; // return the citizen or null if not found
}

export async function findCitizenById(id) {
  const query = `
    SELECT citizen_id, full_name, email, unit_number, profile_settings
    FROM citizens
    WHERE citizen_id = $1
  `;
  const result = await pool.query(query, [id]);
  return result.rows[0] || null;
}

export async function createCitizen({ full_name, email, password_hash, unit_number }) {
  const query = `
    INSERT INTO citizens (full_name, email, password_hash, unit_number)
    VALUES ($1, $2, $3, $4)
    RETURNING citizen_id, full_name, email, unit_number
  `;
  const values = [full_name, email, password_hash, unit_number || null];
  const result = await pool.query(query, values);
  return result.rows[0]; // return the created citizen (no password)
}
