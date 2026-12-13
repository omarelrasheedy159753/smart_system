// modules/provider-tasks/providerTasks.repository.js — SQL for the team task board
import pool from '../../../shared/config/db.js';
import { imagesJson, evidenceJson } from '../../../shared/modules/issue-images/issueImages.js';

const COLUMNS = `
  t.task_id, t.employee_id, e.full_name AS employee_name, t.title, t.description,
  t.priority, t.status, t.progress, t.due_at, t.completed_at, t.created_at, t.updated_at,
  t.booking_id, t.employee_note, b.status AS booking_status, COALESCE(b.location, i.location) AS location,
  sl.start_time AS appointment_time, s.service_name, COALESCE(c.full_name, ic.full_name) AS citizen_name,
  t.issue_id, t.start_at, t.end_at, i.issue_type, i.issue_category, i.latitude, i.longitude,
  CASE WHEN t.issue_id IS NULL THEN '[]'::json ELSE ${imagesJson('i')} END AS images,
  ${evidenceJson('t')} AS evidence
`;
const FROM = `employee_tasks t LEFT JOIN employees e ON e.employee_id = t.employee_id
  LEFT JOIN issues i ON i.issue_id = t.issue_id
  LEFT JOIN citizens ic ON ic.citizen_id = i.citizen_id
  LEFT JOIN service_bookings b ON b.booking_id = t.booking_id
  LEFT JOIN service_slots sl ON sl.slot_id = b.slot_id
  LEFT JOIN provider_services ps ON ps.provider_service_id = sl.provider_service_id
  LEFT JOIN services s ON s.service_id = ps.service_id
  LEFT JOIN citizens c ON c.citizen_id = b.citizen_id`;

export async function findEmployeeTasks(providerId, employeeId) {
  const { rows } = await pool.query(`SELECT ${COLUMNS} FROM ${FROM}
    WHERE t.provider_id = $1 AND t.employee_id = $2 ORDER BY t.created_at DESC, t.task_id DESC`, [providerId, employeeId]);
  return rows;
}

export async function findTasks(providerId) {
  const { rows } = await pool.query(`
    SELECT ${COLUMNS} FROM ${FROM}
    WHERE t.provider_id = $1
    ORDER BY (t.due_at IS NULL), t.due_at, t.task_id
  `, [providerId]);
  return rows;
}

export async function findTask(providerId, taskId) {
  const { rows } = await pool.query(`SELECT ${COLUMNS} FROM ${FROM} WHERE t.provider_id = $1 AND t.task_id = $2`, [providerId, taskId]);
  return rows[0] || null;
}

// The employee must belong to this provider and still be in the directory
export async function employeeBelongs(providerId, employeeId) {
  const { rows } = await pool.query(
    "SELECT 1 FROM employees WHERE provider_id = $1 AND employee_id = $2 AND removed_at IS NULL AND account_status = 'active'",
    [providerId, employeeId]
  );
  return rows.length > 0;
}

export async function createTask(providerId, t) {
  const { rows } = await pool.query(`
    INSERT INTO employee_tasks (provider_id, employee_id, title, description, priority, status, progress, due_at, completed_at)
    VALUES ($1, $2, $3, $4, $5, $6::varchar, $7, $8, CASE WHEN $6::varchar = 'completed' THEN NOW() END)
    RETURNING task_id
  `, [providerId, t.employee_id, t.title, t.description, t.priority, t.status, t.progress, t.due_at]);
  return rows[0].task_id;
}

export async function updateTask(providerId, taskId, t) {
  // completed_at is stamped when a task becomes completed and cleared if it is reopened
  const { rowCount } = await pool.query(`
    UPDATE employee_tasks SET
      employee_id = $3, title = $4, description = $5, priority = $6, status = $7::varchar, progress = $8, due_at = $9,
      completed_at = CASE
        WHEN $7::varchar = 'completed' THEN COALESCE(completed_at, NOW())
        ELSE NULL END,
      updated_at = NOW()
    WHERE provider_id = $1 AND task_id = $2
  `, [providerId, taskId, t.employee_id, t.title, t.description, t.priority, t.status, t.progress, t.due_at]);
  return rowCount > 0;
}

export async function deleteTask(providerId, taskId) {
  const { rowCount } = await pool.query('DELETE FROM employee_tasks WHERE provider_id = $1 AND task_id = $2', [providerId, taskId]);
  return rowCount > 0;
}

// Tasks that belong to [from, to) — by due date, or by creation date when there is none.
// `month_at` is that date; it is the base of every performance number.
export async function findTasksDueBetween(providerId, from, to) {
  const { rows } = await pool.query(`
    SELECT t.task_id, t.employee_id, t.status, t.due_at, t.completed_at,
           COALESCE(t.due_at, t.created_at) AS month_at
    FROM employee_tasks t
    WHERE t.provider_id = $1 AND COALESCE(t.due_at, t.created_at) >= $2 AND COALESCE(t.due_at, t.created_at) < $3
  `, [providerId, from, to]);
  return rows;
}

export async function findOpenTaskCounts(providerId) {
  const { rows } = await pool.query(`
    SELECT employee_id, count(*)::int AS open_tasks,
           count(*) FILTER (WHERE due_at < NOW())::int AS overdue
    FROM employee_tasks
    WHERE provider_id = $1 AND status NOT IN ('completed', 'cancelled')
    GROUP BY employee_id
  `, [providerId]);
  return rows;
}

export async function findActiveEmployees(providerId) {
  const { rows } = await pool.query(`
    SELECT employee_id, full_name, job_title, duty_status, account_status
    FROM employees
    WHERE provider_id = $1 AND removed_at IS NULL
    ORDER BY LOWER(full_name)
  `, [providerId]);
  return rows;
}
