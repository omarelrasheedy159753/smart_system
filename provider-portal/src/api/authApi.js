import { apiRequest } from './client.js'

const BASE_URL = '/provider/auth'

export async function loginProvider({ email, password }) {
  const data = await apiRequest(`${BASE_URL}/login`, {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  }, 'Login failed.')
  return data.provider
}

export async function getCurrentProvider() {
  const data = await apiRequest(`${BASE_URL}/me`, { method: 'GET' }, 'Could not check your session.')
  return data.provider
}

export async function logoutProvider() {
  await apiRequest(`${BASE_URL}/logout`, { method: 'POST' }, 'Logout failed.')
}
