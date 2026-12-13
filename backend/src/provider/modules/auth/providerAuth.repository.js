// modules/provider-auth/providerAuth.repository.js — provider account lookups
import pool from '../../../shared/config/db.js';

// Includes password_hash: only for checking the password at login
export async function findProviderByEmail(email) {
  const result = await pool.query(
    `SELECT provider_id, organization_name, email, password_hash
     FROM providers WHERE lower(email) = lower($1);`,
    [email]
  );
  return result.rows[0] || null;
}

export async function findProviderById(providerId) {
  const result = await pool.query(
    'SELECT provider_id, organization_name, email FROM providers WHERE provider_id = $1;',
    [providerId]
  );
  return result.rows[0] || null;
}
