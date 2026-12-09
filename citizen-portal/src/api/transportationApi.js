import { apiRequest } from './client.js';

const BASE_URL = '/transportation';

// Every route with its path points and stops
export async function getRoutes() {
  const data = await apiRequest(`${BASE_URL}/routes`, {
    method: 'GET',
    credentials: 'include',
  }, 'Failed to load routes.');
  return data.routes;
}

// Trips running now and starting in the next few hours:
// { server_time, trips: [{ round_id, route_id, bus_code, license_plate, direction, delayed, start_at, end_at }] }
export async function getLiveTrips() {
  return apiRequest(`${BASE_URL}/live`, {
    method: 'GET',
    credentials: 'include',
  }, 'Failed to load live buses.');
}

// One route with its path points and stops
export async function getRoute(routeId) {
  const data = await apiRequest(`${BASE_URL}/routes/${routeId}`, {
    method: 'GET',
    credentials: 'include',
  }, 'Failed to load route.');
  return data.route;
}
