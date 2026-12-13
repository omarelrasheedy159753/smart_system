// modules/provider-buses/providerBuses.service.js — rules for a provider's fleet
import { AppError } from '../../../shared/middleware/error.middleware.js';
import * as repo from './providerBuses.repository.js';

// Stored on the bus. "On route" / "Delayed" come from the bus's current trip.
export const BUS_STATUSES = ['available', 'maintenance', 'retired'];
export const MAX_CAPACITY = 200;

// Letters (Latin or Arabic), digits, spaces and dashes, e.g. "HT 104 CA" or "ق ط 1234"
const PLATE_PATTERN = /^[\p{L}\p{N}][\p{L}\p{N} -]*$/u;

export function busCode(busId) {
  return `BUS-${String(busId).padStart(3, '0')}`;
}

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new AppError('Bus not found.', 404);
  return id;
}

export function validateBus(body = {}, { allowRetired = false } = {}) {
  const plate = typeof body.license_plate === 'string'
    ? body.license_plate.trim().replace(/\s+/g, ' ').toUpperCase()
    : '';
  if (!plate) throw new AppError('License plate is required.', 400);
  if (plate.length < 2 || plate.length > 30) {
    throw new AppError('License plate must be 2 to 30 characters.', 400);
  }
  if (!PLATE_PATTERN.test(plate)) {
    throw new AppError('License plate can only use letters, numbers, spaces and dashes.', 400);
  }

  const capacity = typeof body.capacity === 'string' && body.capacity.trim() !== ''
    ? Number(body.capacity)
    : body.capacity;
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > MAX_CAPACITY) {
    throw new AppError(`Capacity must be a whole number from 1 to ${MAX_CAPACITY} seats.`, 400);
  }

  const status = body.status ?? 'available';
  const allowed = allowRetired ? BUS_STATUSES : ['available', 'maintenance'];
  if (!allowed.includes(status)) throw new AppError('Choose a valid bus status.', 400);

  // Home depot is optional (empty = not set)
  let home_depot_id = null;
  if (body.home_depot_id !== undefined && body.home_depot_id !== null && body.home_depot_id !== '') {
    home_depot_id = Number(body.home_depot_id);
    if (!Number.isInteger(home_depot_id) || home_depot_id <= 0) throw new AppError('Choose a valid depot.', 400);
  }

  return { license_plate: plate, capacity, status, home_depot_id };
}

// The depot must be the provider's own, open, and have room for the bus
async function checkDepot(providerId, depotId, currentDepotId = null) {
  if (depotId === null) return;
  const depot = await repo.findDepotForProvider(providerId, depotId);
  if (!depot) throw new AppError('Choose one of your own depots.', 400);
  if (!depot.is_active) throw new AppError(`${depot.depot_name} is closed. Choose another depot.`, 409);
  const alreadyThere = currentDepotId === depotId;
  if (!alreadyThere && depot.capacity !== null && depot.bus_count >= depot.capacity) {
    throw new AppError(`${depot.depot_name} is full (${depot.capacity} buses).`, 409);
  }
}

// What the provider sees: available / on_route / delayed / maintenance / retired
function shape(row) {
  let display_status = row.status;
  if (row.status !== 'retired' && row.current_round_id) {
    display_status = row.current_trip_status === 'delayed' ? 'delayed' : 'on_route';
  }
  return {
    bus_id: row.bus_id,
    code: busCode(row.bus_id),
    license_plate: row.license_plate,
    capacity: row.capacity,
    status: row.status,
    display_status,
    current_route: row.current_route_id
      ? { route_id: row.current_route_id, route_name: row.current_route_name }
      : null,
    home_depot: row.home_depot_id
      ? { depot_id: row.home_depot_id, depot_name: row.home_depot_name }
      : null,
    upcoming_trips: row.upcoming_trips,
  };
}

export function fleetCounts(buses) {
  const count = (s) => buses.filter((b) => b.display_status === s).length;
  const active = buses.filter((b) => b.status !== 'retired');
  return {
    total: active.length,
    on_route: count('on_route') + count('delayed'),
    available: count('available'),
    maintenance: count('maintenance'),
    retired: count('retired'),
    active_routes: new Set(active.map((b) => b.current_route?.route_id).filter(Boolean)).size,
  };
}

// Postgres unique violation on buses.license_plate
function duplicatePlate(err) {
  if (err.code === '23505') {
    return new AppError('A bus with this license plate is already registered.', 409);
  }
  return err;
}

export async function listBuses(providerId) {
  const buses = (await repo.findBusesByProvider(providerId)).map(shape);
  return { buses, counts: fleetCounts(buses) };
}

export async function getBus(providerId, busId) {
  const row = await repo.findBusById(providerId, parseId(busId));
  if (!row) throw new AppError('Bus not found.', 404);
  return shape(row);
}

export async function addBus(providerId, body) {
  const data = validateBus(body);
  await checkDepot(providerId, data.home_depot_id);
  try {
    const id = await repo.createBus(providerId, data);
    return getBus(providerId, id);
  } catch (err) {
    throw duplicatePlate(err);
  }
}

export async function editBus(providerId, busId, body) {
  const id = parseId(busId);
  const current = await repo.findBusById(providerId, id);
  if (!current) throw new AppError('Bus not found.', 404);

  const data = validateBus(body, { allowRetired: true });
  await checkDepot(providerId, data.home_depot_id, current.home_depot_id);
  // A bus that still has trips coming up must stay available
  if (data.status !== 'available' && current.upcoming_trips > 0) {
    throw new AppError(
      `This bus has ${current.upcoming_trips} upcoming trip(s). Cancel or move them before changing its status.`,
      409
    );
  }

  try {
    await repo.updateBus(providerId, id, data);
  } catch (err) {
    throw duplicatePlate(err);
  }
  return getBus(providerId, id);
}

export async function removeBus(providerId, busId) {
  const id = parseId(busId);
  const current = await repo.findBusById(providerId, id);
  if (!current) throw new AppError('Bus not found.', 404);

  // Trips are kept as history, so a bus that ever had trips is retired instead
  if (await repo.countTrips(id) > 0) {
    throw new AppError('This bus has trip history and cannot be deleted. Set its status to Retired instead.', 409);
  }
  await repo.deleteBus(providerId, id);
}
