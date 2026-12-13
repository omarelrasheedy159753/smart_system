import { apiRequest } from './client.js';

const BASE_URL = '/services';

// Active services from all providers
export async function getServices() {
  const data = await apiRequest(BASE_URL, { method: 'GET' }, 'Failed to load services.');
  return data.services;
}

// { service, provider_services } — one service plus the provider's other services
export async function getService(serviceId, providerId) {
  const query = providerId ? `?provider_id=${encodeURIComponent(providerId)}` : '';
  return apiRequest(`${BASE_URL}/${serviceId}${query}`, { method: 'GET' }, 'Failed to load this service.');
}
