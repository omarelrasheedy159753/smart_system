export const STATUSES = { todo: 'Assigned', in_progress: 'In progress', in_review: 'In review', completed: 'Completed', cancelled: 'Cancelled' }
export function formatDate(value) {
  return value ? new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : 'No due date'
}
// "27 Nov 2026, 14:00 → 16:00" (end shows its date only when it is another day)
export function formatWindow(start, end) {
  if (!start || !end) return null
  const day = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date(d))
  const endText = day(start) === day(end)
    ? new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', timeStyle: 'short' }).format(new Date(end))
    : formatDate(end)
  return `${formatDate(start)} → ${endText}`
}
export const issueCode = (id) => `ISS-${String(id).padStart(4, '0')}`
