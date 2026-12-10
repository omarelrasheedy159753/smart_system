// admin/issues/issues.service.js
import * as repo from './issues.repository.js';

export async function listIssues() {
  const rows = await repo.listIssues();
  const unresolved = rows.filter((i) => ['open', 'in_progress'].includes(i.status));
  const weekAgo = Date.now() - 7 * 24 * 3600 * 1000;
  const resolvedWeek = rows.filter((i) => i.resolved_at && new Date(i.resolved_at).getTime() >= weekAgo);
  const turnaround = resolvedWeek.length
    ? Math.round(resolvedWeek.reduce((s, i) => s + (new Date(i.resolved_at) - new Date(i.created_at)), 0) / resolvedWeek.length / 3600000)
    : null;
  return {
    issues: rows,
    counts: {
      unresolved: unresolved.length,
      high_priority: unresolved.filter((i) => ['high', 'urgent'].includes(i.priority)).length,
      in_progress: rows.filter((i) => i.status === 'in_progress').length,
      assigned: rows.filter((i) => i.status === 'in_progress' && (i.provider_name || i.employee_name)).length,
      open: rows.filter((i) => i.status === 'open').length,
      unassigned: rows.filter((i) => i.status === 'open' && !i.provider_name && !i.employee_name).length,
      resolved_week: resolvedWeek.length,
      avg_turnaround_hours: turnaround,
    },
  };
}
