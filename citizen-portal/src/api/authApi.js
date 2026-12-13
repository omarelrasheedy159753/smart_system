
import { apiRequest } from './client.js';

const BASE_URL = '/auth/citizen';

// Multipart: text fields + the national ID file. The account stays pending until an admin approves it.
export async function registerCitizen(data, nationalIdFile) {
  const form = new FormData();
  Object.entries(data).forEach(([key, value]) => { if (value != null) form.append(key, value); });
  if (nationalIdFile) form.append('national_id', nationalIdFile);
  return apiRequest(`${BASE_URL}/register`, {
    method: 'POST',
    credentials: 'include',
    body: form,
  }, 'Registration failed.');
}

export async function loginCitizen(data) {
  return apiRequest(`${BASE_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  }, 'Login failed.');
}

export async function getCurrentCitizen() {
  return apiRequest(`${BASE_URL}/me`, {
    method: 'GET',
    credentials: 'include',
  }, 'Not authenticated.');
}

export async function logoutCitizen() {
  return apiRequest(`${BASE_URL}/logout`, {
    method: 'POST',
    credentials: 'include',
  }, 'Logout failed.');
}
