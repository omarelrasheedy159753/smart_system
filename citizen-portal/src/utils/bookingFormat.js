export const BOOKING_STATUSES = {
  pending: 'Awaiting provider', confirmed: 'Confirmed', in_progress: 'In progress',
  completed: 'Completed', rejected: 'Declined', cancelled: 'Cancelled',
};

export function formatAppointment(value) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Cairo', dateStyle: 'medium', timeStyle: 'short',
  }).format(new Date(value));
}

const cairoParts = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

export function cairoInputValue(ms) {
  const parts = Object.fromEntries(cairoParts.formatToParts(new Date(ms)).map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

// Convert the requested Cairo wall time using its date-specific UTC offset,
// including daylight saving. Reject times skipped by a clock change.
export function cairoInputToIso(value) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) throw new Error('Choose a preferred date and time.');
  const wallTime = Date.parse(`${value}:00Z`);
  if (!Number.isFinite(wallTime)) throw new Error('Choose a valid date and time.');
  let guess = wallTime;
  for (let i = 0; i < 4; i += 1) {
    const displayed = Date.parse(`${cairoInputValue(guess)}:00Z`);
    guess += wallTime - displayed;
  }
  if (cairoInputValue(guess) !== value) throw new Error('That time is unavailable because the clocks change. Choose another time.');
  return new Date(guess).toISOString();
}
