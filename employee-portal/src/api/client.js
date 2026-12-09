const BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '')
export async function apiRequest(path, options = {}) {
  let response
  try { response = await fetch(`${BASE}/employee${path}`, { credentials: 'include', ...options,
    headers: options.body && !(options.body instanceof FormData) ? { 'Content-Type': 'application/json', ...options.headers } : options.headers }) }
  catch { throw new Error('The service is unavailable. Please try again shortly.') }
  let data
  try { data = await response.json() } catch { throw new Error('The service is unavailable. Please try again shortly.') }
  if (!response.ok) {
    if (response.status === 401 && !path.startsWith('/auth/login')) window.dispatchEvent(new Event('employee-session-expired'))
    const error = new Error(response.status >= 500 ? 'The service is unavailable. Please try again shortly.' : data.message || 'Request failed.')
    error.status = response.status
    throw error
  }
  return data
}
