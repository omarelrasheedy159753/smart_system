import jwt from 'jsonwebtoken';
import { AppError } from '../../shared/middleware/error.middleware.js';
import { findEmployee } from '../modules/employee/employee.repository.js';

export const EMPLOYEE_COOKIE = 'employee_token';

export async function authenticateEmployee(req, res, next) {
  try {
    const header = req.headers.authorization;
    let token = req.cookies?.[EMPLOYEE_COOKIE];
    if (header !== undefined) {
      const match = typeof header === 'string' && /^Bearer\s+(\S+)$/i.exec(header);
      if (!match) throw new AppError('Use Authorization: Bearer <token>.', 401);
      token = match[1];
    }
    if (!token) throw new AppError('Please sign in to your employee account.', 401);
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.role !== 'employee' || !Number.isInteger(payload.id) || !Number.isInteger(payload.provider_id)) {
      throw new AppError('This area is for employees only.', 403);
    }
    const employee = await findEmployee(payload.id);
    if (!employee || employee.provider_id !== payload.provider_id) throw new AppError('Your employee account is not active. Contact your provider.', 401);
    req.employee = employee;
    next();
  } catch (err) { next(err); }
}
