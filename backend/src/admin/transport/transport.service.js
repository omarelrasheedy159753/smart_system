// admin/transport/transport.service.js
import * as repo from './transport.repository.js';
import * as transit from '../../citizen/transportation/transportation.service.js';

export async function getOverview() {
  const [routes, fleet, trips] = await Promise.all([
    repo.listRoutesOverview(),
    repo.getFleetSummary(),
    repo.getTripsSummary(),
  ]);
  return { routes, fleet, trips };
}

// Same data the citizen live map uses
export const getTransitRoutes = async () => ({ routes: await transit.getAllRoutes() });
export const getLiveTrips = () => transit.getLiveTrips();
