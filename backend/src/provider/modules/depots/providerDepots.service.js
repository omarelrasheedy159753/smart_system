// modules/provider-depots/providerDepots.service.js — rules for depots
import { AppError } from '../../../shared/middleware/error.middleware.js';
import * as repo from './providerDepots.repository.js';

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new AppError('Depot not found.', 404);
  return id;
}

export function validateDepot(body = {}, { editing = false } = {}) {
  const name = typeof body.depot_name === 'string' ? body.depot_name.trim().replace(/\s+/g, ' ') : '';
  if (name.length < 2) throw new AppError('Enter a depot name (at least 2 characters).', 400);
  if (name.length > 150) throw new AppError('Depot name is too long (max 150 characters).', 400);

  const address = typeof body.address === 'string' ? body.address.trim() : '';
  if (address.length > 255) throw new AppError('Address is too long (max 255 characters).', 400);

  const lat = Number(body.lat);
  const lng = Number(body.lng);
  if (body.lat == null || body.lng == null || !Number.isFinite(lat) || !Number.isFinite(lng)
    || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    throw new AppError('Pin the depot location on the map.', 400);
  }

  let capacity = null;
  if (body.capacity !== undefined && body.capacity !== null && body.capacity !== '') {
    capacity = Number(body.capacity);
    if (!Number.isInteger(capacity) || capacity < 1 || capacity > 1000) {
      throw new AppError('Capacity must be a whole number from 1 to 1000 buses.', 400);
    }
  }

  return {
    depot_name: name,
    address: address || null,
    lat,
    lng,
    capacity,
    is_active: editing ? body.is_active !== false : true,
  };
}

function duplicateName(err) {
  if (err.code === '23505') return new AppError('You already have a depot with this name.', 409);
  return err;
}

export async function listDepots(providerId) {
  return repo.findDepotsByProvider(providerId);
}

export async function getDepot(providerId, depotId) {
  const depot = await repo.findDepot(providerId, parseId(depotId));
  if (!depot) throw new AppError('Depot not found.', 404);
  return depot;
}

export async function addDepot(providerId, body) {
  const data = validateDepot(body);
  try {
    const id = await repo.createDepot(providerId, data);
    return getDepot(providerId, id);
  } catch (err) {
    throw duplicateName(err);
  }
}

export async function editDepot(providerId, depotId, body) {
  const current = await getDepot(providerId, depotId);
  const data = validateDepot(body, { editing: true });
  if (data.capacity !== null && current.bus_count > data.capacity) {
    throw new AppError(`${current.bus_count} buses use this depot, so capacity cannot be less than ${current.bus_count}.`, 409);
  }
  if (!data.is_active && current.bus_count > 0) {
    throw new AppError(`Move the ${current.bus_count} bus(es) to another depot before closing this one.`, 409);
  }
  try {
    await repo.updateDepot(providerId, current.depot_id, data);
  } catch (err) {
    throw duplicateName(err);
  }
  return getDepot(providerId, current.depot_id);
}

export async function removeDepot(providerId, depotId) {
  const current = await getDepot(providerId, depotId);
  if (current.bus_count > 0) {
    throw new AppError(`${current.bus_count} bus(es) use this depot. Move them to another depot first.`, 409);
  }
  await repo.deleteDepot(providerId, current.depot_id);
}
