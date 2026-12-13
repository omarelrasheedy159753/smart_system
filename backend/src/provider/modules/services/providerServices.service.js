// modules/provider-services/providerServices.service.js — checks input and shapes services
import { AppError } from '../../../shared/middleware/error.middleware.js';
import * as repo from './providerServices.repository.js';

// Must match the choices on the Add / Edit service page
export const CATEGORIES = [
  'Home maintenance',
  'Cleaning',
  'Utilities',
  'Health',
  'Local transport',
  'Accessibility',
  'Airport transfer',
  'Private charter',
  'Special events',
  'Other',
];
export const PRICE_UNITS = ['trip', 'hour', 'seat', 'visit'];
export const AVAILABLE_DAYS = [
  'Monday – Friday',
  'Monday – Saturday',
  'Daily',
  'Weekends only',
  'By appointment',
];

const MAX_PRICE = 1000000;

function text(value, label, min, max, { required = true } = {}) {
  const clean = typeof value === 'string' ? value.trim() : '';
  if (!clean) {
    if (required) throw new AppError(`${label} is required.`, 400);
    return null;
  }
  if (clean.length < min) throw new AppError(`${label} must be at least ${min} characters.`, 400);
  if (clean.length > max) throw new AppError(`${label} must be ${max} characters or less.`, 400);
  return clean;
}

function oneOf(value, list, label) {
  if (!list.includes(value)) throw new AppError(`Choose a valid ${label}.`, 400);
  return value;
}

function parsePrice(value) {
  const n = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (typeof n !== 'number' || !Number.isFinite(n)) {
    throw new AppError('Starting price must be a number.', 400);
  }
  if (n < 0) throw new AppError('Starting price cannot be negative.', 400);
  if (n > MAX_PRICE) throw new AppError('Starting price is too high.', 400);
  return Math.round(n * 100) / 100;
}

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new AppError('Service not found.', 404);
  return id;
}

// Validated service fields from a request body (used for add and edit)
export function validateService(body = {}) {
  const available_days = oneOf(body.available_days, AVAILABLE_DAYS, 'availability');
  return {
    service_name: text(body.service_name, 'Service name', 2, 150),
    description: text(body.description, 'Description', 10, 2000),
    category: oneOf(body.category, CATEGORIES, 'category'),
    service_area: text(body.service_area, 'Service area', 2, 150),
    price: parsePrice(body.price),
    price_unit: oneOf(body.price_unit, PRICE_UNITS, 'price unit'),
    available_days,
    // Hours are optional only for "By appointment"
    operating_hours: text(body.operating_hours, 'Operating hours', 3, 50, {
      required: available_days !== 'By appointment',
    }),
    is_active: body.is_active === undefined ? true : body.is_active === true,
  };
}

// numeric comes back from pg as a string
function shape(row) {
  return row && { ...row, price: Number(row.price) };
}

export async function listServices(providerId) {
  const services = (await repo.findServicesByProvider(providerId)).map(shape);
  const active = services.filter((s) => s.is_active).length;
  return {
    services,
    counts: { all: services.length, active, inactive: services.length - active },
  };
}

export async function getService(providerId, serviceId) {
  const service = await repo.findServiceById(providerId, parseId(serviceId));
  if (!service) throw new AppError('Service not found.', 404);
  return shape(service);
}

export async function addService(providerId, body) {
  return shape(await repo.createService(providerId, validateService(body)));
}

export async function editService(providerId, serviceId, body) {
  const id = parseId(serviceId);
  const service = await repo.updateService(providerId, id, validateService(body));
  if (!service) throw new AppError('Service not found.', 404);
  return shape(service);
}

export async function setServiceStatus(providerId, serviceId, body = {}) {
  const id = parseId(serviceId);
  if (typeof body.is_active !== 'boolean') {
    throw new AppError('is_active must be true or false.', 400);
  }
  const service = await repo.setServiceActive(providerId, id, body.is_active);
  if (!service) throw new AppError('Service not found.', 404);
  return shape(service);
}
