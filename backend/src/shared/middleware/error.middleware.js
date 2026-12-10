
export class AppError extends Error {
  constructor(message, statusCode, details) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    if (details) this.details = details; // extra JSON fields for the client
  }
}

export function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message    = err.message    || 'Internal Server Error';

  if (err.code === '23505') {
    statusCode = 409;
    message = err.isOperational ? err.message : 'A record with this value already exists.';
    if (process.env.NODE_ENV === 'development') {
      console.error('[23505] constraint:', err.constraint, '| detail:', err.detail);
    }
  }

  if (err.name === 'JsonWebTokenError') { statusCode = 401; message = 'Invalid token.'; }
  if (err.name === 'TokenExpiredError') { statusCode = 401; message = 'Token has expired. Please log in again.'; }

  res.status(statusCode).json({
    success: false,
    message,
    ...(err.isOperational && err.details),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
}
