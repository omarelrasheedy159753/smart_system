import { AppError } from '../../../shared/middleware/error.middleware.js';
import * as repo from './menu.repository.js';

function validateId(value) {
  const id = Number(value);
  if (!/^\d+$/.test(String(value)) || !Number.isSafeInteger(id) || id < 1 || id > 2147483647) {
    throw new AppError('Menu item ID must be a positive integer.', 400);
  }
  return id;
}

function validateItem(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError('A menu item object is required.', 400);
  }

  const { name, description = '', price } = body;
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 150) {
    throw new AppError('Name is required and must be at most 150 characters.', 400);
  }
  if (typeof description !== 'string' || description.length > 2000) {
    throw new AppError('Description must be a string of at most 2000 characters.', 400);
  }
  if (typeof price !== 'number' || !Number.isFinite(price) || price < 0
      || price > 99999999.99 || Math.abs(price * 100 - Math.round(price * 100)) > 0.000001) {
    throw new AppError('Price must be a non-negative number with at most two decimal places.', 400);
  }

  return { name: name.trim(), description: description.trim(), price };
}

function requireItem(item) {
  if (!item) throw new AppError('Menu item not found.', 404);
  return item;
}

export async function listMenuItems() {
  return repo.findAll();
}

export async function getMenuItem(id) {
  return requireItem(await repo.findById(validateId(id)));
}

export async function createMenuItem(body) {
  return repo.create(validateItem(body));
}

export async function updateMenuItem(id, body) {
  const itemId = validateId(id);
  const values = validateItem(body);
  return requireItem(await repo.update(itemId, values));
}

export async function deleteMenuItem(id) {
  return requireItem(await repo.remove(validateId(id)));
}
