import pool from '../../../shared/config/db.js';
import { AppError } from '../../../shared/middleware/error.middleware.js';
import { syncIssueStatus } from '../issues/providerIssues.repository.js';
import { storeEvidence, removeFiles } from '../../../shared/modules/issue-images/issueImages.js';

// Booking rows are always locked before task rows, including employee updates.
// This matches booking cancellation and completion, avoiding conflicting writes.
// `evidence` (employee only): checked photos saved with the task, as proof the work is done.
export async function saveWork(providerId, input, taskId = null, employeeActor = null, evidence = []) {
  const client = await pool.connect();
  let written = [];
  try {
    await client.query('BEGIN');
    let booking;
    if (input.booking_id) {
      const { rows } = await client.query(`SELECT b.booking_id, b.slot_id, b.status, sl.start_time
        FROM service_bookings b JOIN service_slots sl ON sl.slot_id = b.slot_id
        JOIN provider_services ps ON ps.provider_service_id = sl.provider_service_id
        WHERE b.booking_id = $1 AND ps.provider_id = $2 FOR UPDATE OF b`, [input.booking_id, providerId]);
      booking = rows[0];
      if (!booking) throw new AppError('Booking not found.', 404);
    }
    let current;
    if (taskId) {
      const { rows } = await client.query('SELECT * FROM employee_tasks WHERE provider_id = $1 AND task_id = $2 FOR UPDATE', [providerId, taskId]);
      current = rows[0];
      if (!current || (employeeActor && current.employee_id !== employeeActor)) throw new AppError('Task not found.', 404);
      if (current.booking_id !== (input.booking_id || null)) throw new AppError('A task cannot be moved to another booking.', 409);
    }
    // Employee requests can change only work progress, never the assignment.
    const data = employeeActor ? { ...current, ...input, employee_id: current.employee_id } : input;
    if (employeeActor && !allowedEmployeeStatus(current.status, data.status)) throw new AppError('This task cannot be changed to that status.', 409);
    if (booking && ['cancelled', 'rejected', 'completed'].includes(booking.status)) {
      throw new AppError('This booking is already closed. Refresh your task list.', 409);
    }
    if (booking && !['confirmed', 'in_progress'].includes(booking.status)) throw new AppError('Accept the booking before assigning work.', 409);
    if (booking?.status === 'in_progress' && data.status === 'todo') throw new AppError('Work has already started for this booking.', 409);
    if (booking && !data.employee_id) throw new AppError('Choose an employee for this booking.', 400);
    if (data.employee_id) {
      const { rowCount } = await client.query(`SELECT employee_id FROM employees WHERE employee_id = $1
        AND provider_id = $2 AND removed_at IS NULL AND account_status = 'active' FOR SHARE`, [data.employee_id, providerId]);
      if (!rowCount) throw new AppError('Choose an active employee from your own team.', 400);
    }
    const values = [providerId, data.employee_id || null, data.title, data.description, data.priority,
      data.status, data.status === 'completed' ? 100 : data.progress, data.due_at || null, data.booking_id || null];
    let savedId;
    if (current) {
      const { rows } = await client.query(`UPDATE employee_tasks SET employee_id=$2, title=$3, description=$4,
        priority=$5, status=$6::varchar, progress=$7, due_at=$8, booking_id=$9,
        completed_at=CASE WHEN $6::varchar='completed' THEN COALESCE(completed_at,NOW()) ELSE NULL END,
        employee_note=$10, updated_at=NOW() WHERE provider_id=$1 AND task_id=$11 RETURNING task_id`,
      [...values, data.employee_note ?? current.employee_note, taskId]);
      savedId = rows[0].task_id;
    } else {
      const { rows } = await client.query(`INSERT INTO employee_tasks
        (provider_id,employee_id,title,description,priority,status,progress,due_at,booking_id,completed_at)
        VALUES ($1,$2,$3,$4,$5,$6::varchar,$7,$8,$9,CASE WHEN $6::varchar='completed' THEN NOW() END) RETURNING task_id`, values);
      savedId = rows[0].task_id;
    }
    if (evidence.length) written = await storeEvidence(client, savedId, employeeActor, evidence);
    if (current?.issue_id) await syncIssueStatus(client, current.issue_id);
    if (booking) {
      await client.query('DELETE FROM service_slot_employees WHERE slot_id=$1', [booking.slot_id]);
      await client.query('INSERT INTO service_slot_employees (slot_id,employee_id) VALUES ($1,$2)', [booking.slot_id, data.employee_id]);
      const status = data.status === 'completed' ? 'completed' : data.status === 'cancelled' ? 'cancelled'
        : ['in_progress', 'in_review'].includes(data.status) ? 'in_progress' : booking.status;
      await client.query('UPDATE service_bookings SET status=$2, updated_at=NOW() WHERE booking_id=$1', [booking.booking_id, status]);
      await client.query('UPDATE service_slots SET status=$2 WHERE slot_id=$1', [booking.slot_id, status === 'confirmed' ? 'scheduled' : status]);
    }
    await client.query('COMMIT');
    return savedId;
  } catch (err) {
    await client.query('ROLLBACK');
    await removeFiles(written);
    if (err.code === '23505') throw new AppError('This booking already has a task. Edit its existing assignment.', 409);
    throw err;
  } finally { client.release(); }
}

function allowedEmployeeStatus(current, next) {
  return current === next && !['completed', 'cancelled'].includes(current)
    || ({ todo: ['in_progress'], in_progress: ['in_review', 'completed'], in_review: ['in_progress', 'completed'] }[current] || []).includes(next);
}
