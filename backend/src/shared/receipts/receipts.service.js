// shared/receipts/receipts.service.js — marks messages as delivered for whichever portal is open
import * as complaintsRepo from '../complaints/complaints.repository.js';
import * as directChatRepo from '../direct-chat/directChat.repository.js';
import { markDelivered as markAdminProviderDelivered } from '../admin-provider-messages/adminProviderMessages.service.js';

// `req` carries the authenticated account for the portal named in `role`
export async function markDelivered(role, req) {
  if (role === 'citizen') {
    await complaintsRepo.markDelivered('citizen', req.user.id);
  } else if (role === 'provider') {
    await Promise.all([
      complaintsRepo.markDelivered('provider', req.provider.id),
      directChatRepo.markDelivered({ role: 'provider', providerId: req.provider.id }),
      markAdminProviderDelivered('provider', req.provider.id),
    ]);
  } else if (role === 'admin') {
    await Promise.all([
      complaintsRepo.markDelivered('admin', req.admin.id),
      markAdminProviderDelivered('admin'),
    ]);
  } else if (role === 'employee') {
    await directChatRepo.markDelivered({
      role: 'employee',
      providerId: req.employee.provider_id,
      employeeId: req.employee.employee_id,
    });
  }
}
