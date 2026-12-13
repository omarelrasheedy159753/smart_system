import pool from '../../../shared/config/db.js';

export async function findEmployee(id, { email, password = false } = {}) {
  const { rows } = await pool.query(`SELECT e.employee_id, e.provider_id, e.full_name, e.email,
    e.job_title, e.phone, e.team, e.assignment, e.duty_status, e.joined_at,
    p.organization_name AS provider_name ${password ? ', e.password_hash' : ''}
    FROM employees e JOIN providers p ON p.provider_id=e.provider_id
    WHERE e.removed_at IS NULL AND e.account_status='active'
      AND ${email ? 'LOWER(e.email)=LOWER($1)' : 'e.employee_id=$1'}`, [email || id]);
  return rows[0] || null;
}
