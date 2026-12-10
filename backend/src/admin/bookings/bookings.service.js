// admin/bookings/bookings.service.js
import * as repo from './bookings.repository.js';

export async function listBookings() {
  const rows = await repo.listBookings();
  const count = (s) => rows.filter((b) => b.status === s).length;
  return {
    bookings: rows,
    counts: {
      all: rows.length,
      pending: count('pending'),
      confirmed: count('confirmed'),
      in_progress: count('in_progress'),
      completed: count('completed'),
      cancelled: count('cancelled'),
      active: rows.filter((b) => ['pending', 'confirmed', 'in_progress'].includes(b.status)).length,
      today: rows.filter((b) => b.is_today && b.status !== 'cancelled').length,
    },
  };
}
