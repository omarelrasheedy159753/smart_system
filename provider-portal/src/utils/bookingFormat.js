export const BOOKING_STATUSES = {
  pending: 'New request', confirmed: 'Confirmed', in_progress: 'In progress',
  completed: 'Completed', rejected: 'Declined', cancelled: 'Cancelled',
}

export function formatAppointment(value) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Cairo', dateStyle: 'medium', timeStyle: 'short',
  }).format(new Date(value))
}

export function appointmentDate(value) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date(value))
}
