// admin/bookings/bookings.controller.js — HTTP handlers
import { handle } from '../../shared/utils/http.js';
import * as service from './bookings.service.js';

// GET /api/admin/data/bookings
export const list = handle(async () => service.listBookings());
