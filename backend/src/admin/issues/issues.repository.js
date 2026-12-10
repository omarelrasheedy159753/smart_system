// admin/issues/issues.repository.js — SQL for the admin city-issues overview
import pool from '../../config/db.js';

export async function listIssues() {
  const { rows } = await pool.query(`
    SELECT i.issue_id, i.title, i.description, i.issue_category AS category, i.issue_type, i.location,
           i.latitude, i.longitude, i.status, i.created_at, i.resolved_at, i.resolution_notes,
           c.full_name AS citizen_name, p.organization_name AS provider_name, e.full_name AS employee_name,
           task.priority, task.status AS task_status,
           (SELECT count(*)::int FROM issue_images im WHERE im.issue_id = i.issue_id) AS attachments
    FROM issues i
    JOIN citizens c ON c.citizen_id = i.citizen_id
    LEFT JOIN providers p ON p.provider_id = i.provider_id
    LEFT JOIN employees e ON e.employee_id = i.employee_id
    LEFT JOIN LATERAL (
      SELECT t.priority, t.status FROM employee_tasks t WHERE t.issue_id = i.issue_id
      ORDER BY t.task_id DESC LIMIT 1
    ) task ON TRUE
    ORDER BY i.created_at DESC
    LIMIT 2000`);
  return rows;
}
