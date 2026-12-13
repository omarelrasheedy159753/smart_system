// Input checks for the admin <-> provider message threads
import { AppError } from '../../middleware/error.middleware.js';

export function providerId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0 || id > 2147483647) throw new AppError('Provider not found.', 404);
  return id;
}

export function messageText(body) {
  const text = typeof body?.message_text === 'string' ? body.message_text.trim() : '';
  if (!text || text.length > 4000) throw new AppError('Enter a message of 1 to 4,000 characters.', 400);
  return text;
}
