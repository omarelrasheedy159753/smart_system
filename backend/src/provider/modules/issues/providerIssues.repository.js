// modules/provider-issues/providerIssues.repository.js — SQL for citizen issues seen by providers
import pool from '../../../shared/config/db.js';
import { AppError } from '../../../shared/middleware/error.middleware.js';
import { imagesJson, evidenceJson } from '../../../shared/modules/issue-images/issueImages.js';

// Assignments are the issue's tasks in this provider's task board
const ISSUE_COLUMNS = `
  i.issue_id, i.title, i.issue_category, i.issue_type, i.description, i.location,
  i.latitude, i.longitude, i.status, i.created_at, i.resolved_at, i.provider_id,
  c.full_name AS citizen_name, ${imagesJson('i')} AS images,
  COALESCE((
    SELECT json_agg(json_build_object(
      'task_id', t.task_id, 'employee_id', t.employee_id, 'employee_name', e.full_name,
      'status', t.status, 'start_at', t.start_at, 'end_at', t.end_at, 'priority', t.priority,
      'progress', t.progress, 'completed_at', t.completed_at, 'employee_note', t.employee_note,
      'evidence', ${evidenceJson('t')}
    ) ORDER BY e.full_name)
    FROM employee_tasks t LEFT JOIN employees e ON e.employee_id = t.employee_id
    WHERE t.issue_id = i.issue_id AND t.provider_id = $1 AND t.status <> 'cancelled'
  ), '[]') AS assignments
`;

// Unclaimed issues are visible to every provider; claimed ones only to their provider
export async function findIssues(providerId, { type, status }) {
  const params = [providerId];
  let where = '(i.provider_id IS NULL OR i.provider_id = $1)';
  if (type) { params.push(type); where += ` AND i.issue_type = $${params.length}`; }
  if (status) { params.push(status); where += ` AND i.status = $${params.length}`; }
  const { rows } = await pool.query(`
    SELECT ${ISSUE_COLUMNS}
    FROM issues i LEFT JOIN citizens c ON c.citizen_id = i.citizen_id
    WHERE ${where}
    ORDER BY (i.status IN ('resolved', 'closed')), i.created_at DESC
  `, params);
  return rows;
}

export async function findIssue(providerId, issueId) {
  const { rows } = await pool.query(`
    SELECT ${ISSUE_COLUMNS}
    FROM issues i LEFT JOIN citizens c ON c.citizen_id = i.citizen_id
    WHERE i.issue_id = $2 AND (i.provider_id IS NULL OR i.provider_id = $1)
  `, [providerId, issueId]);
  return rows[0] || null;
}

export async function findActiveEmployees(providerId, db = pool) {
  const { rows } = await db.query(`
    SELECT employee_id, full_name, job_title
    FROM employees
    WHERE provider_id = $1 AND removed_at IS NULL AND account_status = 'active'
    ORDER BY LOWER(full_name)
  `, [providerId]);
  return rows;
}

// Work that overlaps [start, end) for these employees:
//  - open tasks that have a scheduled window (other than this issue's own tasks)
//  - booking appointments the employee is assigned to
export async function findConflicts(employeeIds, start, end, issueId = null, db = pool) {
  const { rows } = await db.query(`
    SELECT t.employee_id, e.full_name AS employee_name, 'task' AS kind, t.task_id AS ref_id,
           t.title, t.start_at, t.end_at
    FROM employee_tasks t JOIN employees e ON e.employee_id = t.employee_id
    WHERE t.employee_id = ANY($1::int[])
      AND t.status NOT IN ('completed', 'cancelled')
      AND t.start_at IS NOT NULL AND t.end_at IS NOT NULL
      AND t.start_at < $3 AND t.end_at > $2
      AND t.issue_id IS DISTINCT FROM $4::int
    UNION ALL
    SELECT se.employee_id, e.full_name, 'booking', b.booking_id,
           COALESCE(s.service_name, 'Service appointment'), sl.start_time, sl.end_time
    FROM service_slot_employees se
    JOIN employees e ON e.employee_id = se.employee_id
    JOIN service_slots sl ON sl.slot_id = se.slot_id
    JOIN service_bookings b ON b.slot_id = sl.slot_id
    LEFT JOIN provider_services ps ON ps.provider_service_id = sl.provider_service_id
    LEFT JOIN services s ON s.service_id = ps.service_id
    WHERE se.employee_id = ANY($1::int[])
      AND b.status NOT IN ('cancelled', 'rejected', 'completed')
      AND sl.start_time < $3 AND sl.end_time > $2
    ORDER BY 2, 6
  `, [employeeIds, start, end, issueId]);
  return rows;
}

// Claims the issue and creates/updates one task per employee, all in one transaction.
// Lock order: issue -> its tasks -> employees (same task-before-employee order as saveWork).
export async function assignIssue(providerId, issueId, input, describeConflicts) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows: [issue] } = await client.query(
      'SELECT * FROM issues WHERE issue_id = $1 FOR UPDATE', [issueId]);
    if (!issue || (issue.provider_id && issue.provider_id !== providerId)) throw new AppError('Issue not found.', 404);
    if (['resolved', 'closed'].includes(issue.status)) throw new AppError('This issue is already resolved.', 409);

    const { rows: existing } = await client.query(
      'SELECT * FROM employee_tasks WHERE issue_id = $1 AND provider_id = $2 FOR UPDATE', [issueId, providerId]);

    const { rows: team } = await client.query(`
      SELECT employee_id, full_name FROM employees
      WHERE provider_id = $1 AND employee_id = ANY($2::int[]) AND removed_at IS NULL AND account_status = 'active'
      ORDER BY employee_id FOR UPDATE
    `, [providerId, input.employee_ids]);
    if (team.length !== input.employee_ids.length) throw new AppError('Choose active employees from your own team.', 400);

    const conflicts = await findConflicts(input.employee_ids, input.start_at, input.end_at, issueId, client);
    if (conflicts.length) throw new AppError(describeConflicts(conflicts), 409, { conflicts });

    const ref = `ISS-${String(issue.issue_id).padStart(4, '0')}`;
    const title = `${ref}: ${issue.title || issue.issue_category}`.slice(0, 200);
    const description = [
      issue.description,
      `Location: ${issue.location}`,
      input.note ? `Provider note: ${input.note}` : null,
    ].filter(Boolean).join('\n\n');

    const byEmployee = new Map(existing.map((t) => [t.employee_id, t]));
    for (const employeeId of input.employee_ids) {
      const task = byEmployee.get(employeeId);
      if (task && !['completed', 'cancelled'].includes(task.status)) {
        await client.query(`UPDATE employee_tasks SET start_at = $2, end_at = $3, due_at = $3, priority = $4,
          description = $5, updated_at = NOW() WHERE task_id = $1`,
        [task.task_id, input.start_at, input.end_at, input.priority, description]);
      } else if (task) {
        // Reopen a cancelled/completed assignment for the new window
        await client.query(`UPDATE employee_tasks SET status = 'todo', progress = 0, completed_at = NULL,
          start_at = $2, end_at = $3, due_at = $3, priority = $4, description = $5, updated_at = NOW()
          WHERE task_id = $1`, [task.task_id, input.start_at, input.end_at, input.priority, description]);
      } else {
        await client.query(`INSERT INTO employee_tasks
          (provider_id, employee_id, title, description, priority, status, progress, due_at, start_at, end_at, issue_id)
          VALUES ($1, $2, $3, $4, $5, 'todo', 0, $6, $7, $6, $8)`,
        [providerId, employeeId, title, description, input.priority, input.end_at, input.start_at, issueId]);
      }
    }
    // Employees taken off the issue: cancel their unfinished work
    const removed = existing.filter((t) => !input.employee_ids.includes(t.employee_id)
      && !['completed', 'cancelled'].includes(t.status)).map((t) => t.task_id);
    if (removed.length) {
      await client.query(`UPDATE employee_tasks SET status = 'cancelled', updated_at = NOW()
        WHERE task_id = ANY($1::int[])`, [removed]);
    }

    await client.query(`UPDATE issues SET provider_id = $2, employee_id = $3, status = 'in_progress', resolved_at = NULL
      WHERE issue_id = $1`, [issueId, providerId, input.employee_ids[0]]);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally { client.release(); }
}

// Keeps the issue status in step with its tasks (called inside saveWork's transaction)
export async function syncIssueStatus(client, issueId) {
  await client.query(`
    UPDATE issues i SET
      status = CASE WHEN s.open = 0 AND s.done > 0 THEN 'resolved' WHEN s.open > 0 THEN 'in_progress' ELSE i.status END,
      resolved_at = CASE WHEN s.open = 0 AND s.done > 0 THEN COALESCE(i.resolved_at, NOW()) ELSE NULL END
    FROM (
      SELECT count(*) FILTER (WHERE status NOT IN ('completed', 'cancelled'))::int AS open,
             count(*) FILTER (WHERE status = 'completed')::int AS done
      FROM employee_tasks WHERE issue_id = $1
    ) s
    WHERE i.issue_id = $1 AND i.status <> 'closed'
  `, [issueId]);
}
