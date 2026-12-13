import { apiRequest } from './client.js';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

export async function getRecipients() {
  return apiRequest('/complaints/recipients', {}, 'Failed to load recipients.');
}

export async function getComplaints() {
  const data = await apiRequest('/complaints', {}, 'Failed to load complaints.');
  return data.complaints;
}

export async function createComplaint(body) {
  const data = await apiRequest('/complaints', {
    method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(body),
  }, 'Failed to send the complaint.');
  return data.complaint;
}

export async function getComplaintThread(id) {
  return apiRequest(`/complaints/${id}`, {}, 'Failed to load the complaint.');
}

export async function replyToComplaint(id, messageText) {
  return apiRequest(`/complaints/${id}/messages`, {
    method: 'POST', headers: JSON_HEADERS, body: JSON.stringify({ message_text: messageText }),
  }, 'Failed to send the message.');
}
