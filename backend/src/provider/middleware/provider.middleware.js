// middleware/provider.middleware.js — only lets signed-in providers through
import jwt from 'jsonwebtoken';
import { AppError } from '../../shared/middleware/error.middleware.js';

export const PROVIDER_COOKIE = 'provider_token';

export function authenticateProvider(req, res, next) {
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
    token = req.cookies?.[PROVIDER_COOKIE];
  }

  if (!token) {
    return next(new AppError('Not authenticated. Please log in.', 401));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'provider' || !Number.isInteger(decoded.id)) {
      return next(new AppError('This area is for service providers only.', 403));
    }
    req.provider = { id: decoded.id, email: decoded.email };
    next();
  } catch (err) {
    next(err);
  }
}
