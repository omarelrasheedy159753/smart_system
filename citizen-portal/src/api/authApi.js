// src/api/authApi.js — all API calls for citizen authentication
// Uses credentials: 'include' so cookies are sent automatically

const BASE_URL = 'http://localhost:5000/api/auth/citizen';

// Register a new citizen
export async function registerCitizen(data) {
  const res = await fetch(`${BASE_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include', // send/receive cookies
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Registration failed.');
  return json;
}

// Login a citizen
export async function loginCitizen(data) {
  const res = await fetch(`${BASE_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Login failed.');
  return json;
}

// Get the currently logged-in citizen (checks the cookie)
export async function getCurrentCitizen() {
  const res = await fetch(`${BASE_URL}/me`, {
    method: 'GET',
    credentials: 'include',
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Not authenticated.');
  return json;
}

// Logout
export async function logoutCitizen() {
  const res = await fetch(`${BASE_URL}/logout`, {
    method: 'POST',
    credentials: 'include',
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Logout failed.');
  return json;
}
