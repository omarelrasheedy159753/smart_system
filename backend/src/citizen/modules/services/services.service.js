// modules/services/services.service.js — shapes services for the citizen portal
import { AppError } from '../../../shared/middleware/error.middleware.js';
import * as repo from './services.repository.js';

// numeric columns come back from pg as strings
function shape(row) {
  return {
    ...row,
    price: Number(row.price),
    rating: row.rating === null ? null : Number(row.rating),
  };
}

export async function listServices() {
  return (await repo.findActiveServices()).map(shape);
}

export async function getService(serviceId, providerId) {
  const id = Number(serviceId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError('Service not found.', 404);
  }

  const provider = providerId === undefined ? null : Number(providerId);
  if (provider !== null && (!Number.isInteger(provider) || provider <= 0 || provider > 2147483647)) {
    throw new AppError('Service not found.', 404);
  }
  const service = await repo.findActiveServiceById(id, provider);
  // Inactive services are hidden from citizens, so they are "not found"
  if (!service) {
    throw new AppError('Service not found.', 404);
  }

  const others = await repo.findOtherActiveServices(service.provider_id, id);
  return { service: shape(service), provider_services: others.map(shape) };
}
