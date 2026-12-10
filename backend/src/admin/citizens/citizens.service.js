// admin/citizens/citizens.service.js
import { AppError } from '../../shared/middleware/error.middleware.js';
import * as repo from './citizens.repository.js';

export async function listCitizens() {
  const rows = await repo.listCitizens();
  const count = (s) => rows.filter((c) => c.account_status === s).length;
  return {
    citizens: rows,
    counts: {
      all: rows.length,
      approved: count('approved'),
      pending: count('pending'),
      rejected: count('rejected'),
      active_week: rows.filter((c) => c.active_this_week).length,
    },
  };
}

export async function getCitizen(id) {
  const citizen = await repo.findCitizen(id);
  if (!citizen) throw new AppError('Citizen not found.', 404);
  const [bookings, issues, complaints] = await Promise.all([
    repo.listCitizenBookings(id),
    repo.listCitizenIssues(id),
    repo.listCitizenComplaints(id),
  ]);
  return { citizen, bookings, issues, complaints };
}
