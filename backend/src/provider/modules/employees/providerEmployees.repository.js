import pool from '../../../shared/config/db.js';

// Password hashes are never selected for directory responses.
const COLUMNS = `employee_id, provider_id, full_name, email, job_title,
  phone, team, assignment, duty_status, account_status, joined_at,
  performance_score, work_history, created_at, updated_at`;

export async function findEmployees(providerId) {
  const { rows } = await pool.query(`
    SELECT ${COLUMNS} FROM employees
    WHERE provider_id = $1 AND removed_at IS NULL
    ORDER BY LOWER(full_name), employee_id
  `, [providerId]);
  return rows;
}

export async function findEmployee(providerId, employeeId) {
  const { rows } = await pool.query(`
    SELECT ${COLUMNS} FROM employees
    WHERE provider_id = $1 AND employee_id = $2 AND removed_at IS NULL
  `, [providerId, employeeId]);
  return rows[0] || null;
}

export async function createEmployee(providerId, employee, passwordHash) {
  const { rows } = await pool.query(`
    INSERT INTO employees
      (provider_id, full_name, email, job_title, phone, team, assignment,
       duty_status, account_status, joined_at, work_history, password_hash)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
    RETURNING ${COLUMNS}
  `, [providerId, employee.full_name, employee.email, employee.job_title,
    employee.phone, employee.team, employee.assignment, employee.duty_status,
    employee.account_status, employee.joined_at, employee.work_history, passwordHash]);
  return rows[0];
}

export async function updateEmployee(providerId, employeeId, employee, passwordHash) {
  const { rows } = await pool.query(`
    UPDATE employees SET full_name = $3, email = $4, job_title = $5,
      phone = $6, team = $7, assignment = $8, duty_status = $9,
      account_status = $10, joined_at = $11, work_history = $12,
      password_hash = COALESCE($13, password_hash), updated_at = NOW()
    WHERE provider_id = $1 AND employee_id = $2 AND removed_at IS NULL
    RETURNING ${COLUMNS}
  `, [providerId, employeeId, employee.full_name, employee.email, employee.job_title,
    employee.phone, employee.team, employee.assignment, employee.duty_status,
    employee.account_status, employee.joined_at, employee.work_history, passwordHash]);
  return rows[0] || null;
}

export async function removeEmployee(providerId, employeeId) {
  // Keep historical appointments and issue assignments intact.
  const { rows } = await pool.query(`
    UPDATE employees SET removed_at = NOW(), updated_at = NOW(),
      account_status = 'inactive', duty_status = 'off_duty'
    WHERE provider_id = $1 AND employee_id = $2 AND removed_at IS NULL
    RETURNING employee_id
  `, [providerId, employeeId]);
  return rows[0] || null;
}
