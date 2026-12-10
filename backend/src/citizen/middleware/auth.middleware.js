import jwt from 'jsonwebtoken';
import { AppError } from '../../shared/middleware/error.middleware.js';

export function authenticate(req, res, next) {
  const authorization = req.headers?.authorization;
  let token;

  if (authorization !== undefined) {
    const match = typeof authorization === 'string'
      && /^Bearer\s+(\S+)$/i.exec(authorization);

    if (!match) {
      return next(new AppError('Use Authorization: Bearer <token>.', 401));
    }

    token = match[1];
  } else {
    token = req.cookies?.token;
  }

  if (!token) {
    return next(new AppError('Not authenticated. Please log in.', 401));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Provider tokens use the same secret, so only accept citizen tokens here
    if (decoded.role !== 'citizen') {
      return next(new AppError('This area is for citizens only.', 403));
    }
    req.user = decoded; // { id, email, role }
    next();
  } catch (err) {
    next(err);
  }
}
