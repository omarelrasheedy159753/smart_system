// middleware/admin.middleware.js — only lets signed-in city administrators through
import jwt from 'jsonwebtoken';
import { AppError } from '../../shared/middleware/error.middleware.js';

export const ADMIN_COOKIE = 'admin_token';

export function authenticateAdmin(req, res, next) {
  const authorization = req.headers?.authorization;
  let token;

  if (authorization !== undefined) {
    const match = typeof authorization === 'string' && /^Bearer\s+(\S+)$/i.exec(authorization);
    if (!match) return next(new AppError('Use Authorization: Bearer <token>.', 401));
    token = match[1];
  } else {
    token = req.cookies?.[ADMIN_COOKIE];
  }

  if (!token) return next(new AppError('Not authenticated. Please log in.', 401));

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'admin' || !Number.isInteger(decoded.id)) {
      return next(new AppError('This area is for city administrators only.', 403));
    }
    req.admin = decoded; // { id, email, role }
    next();
  } catch (err) {
    next(err);
  }
}
