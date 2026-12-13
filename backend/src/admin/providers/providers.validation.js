
import { AppError } from '../../shared/middleware/error.middleware.js';

export function validateCreateProvider(req, res, next) {
  const { organization_name, email, password } = req.body || {};

  const errors = [];

  if (
    typeof organization_name !== 'string' ||
    !organization_name.trim()
  ) {
    errors.push('Organization name is required.');
  }

  if (
    typeof email !== 'string' ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    errors.push('A valid email address is required.');
  }

  if (
    typeof password !== 'string' ||
    password.length < 8
  ) {
    errors.push('Password must contain at least 8 characters.');
  }

  if (errors.length > 0) {
    return next(new AppError(errors.join(' '), 400));
  }

  req.body.organization_name = organization_name.trim();
  req.body.email = email.trim().toLowerCase();

  next();
}
