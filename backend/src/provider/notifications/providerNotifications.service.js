// provider/notifications/providerNotifications.service.js
import * as repo from './providerNotifications.repository.js';

export async function getCounts(providerId) {
  return { counts: await repo.getCounts(providerId) };
}
