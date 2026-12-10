// Small helpers shared by every controller
import { AppError } from '../middleware/error.middleware.js';

// Wraps a controller function: sends { success: true, ...result } and forwards errors to the error handler
export const handle = (fn, status = 200) => async (req, res, next) => {
  try {
    res.status(status).json({ success: true, ...(await fn(req)) });
  } catch (err) {
    next(err);
  }
};

// Validates a numeric id from the URL; anything else is "<label> not found."
export function parseId(value, label = 'Item') {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0 || id > 2147483647) throw new AppError(`${label} not found.`, 404);
  return id;
}
