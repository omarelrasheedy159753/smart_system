const BASE_URL = (import.meta.env?.VITE_API_BASE_URL || '/api').replace(/\/+$/, '')
const UNAVAILABLE_MESSAGE = 'The service is temporarily unavailable. Please try again shortly.'

function requestError(message, status, data) {
  const error = new Error(message)
  error.status = status
  error.data = data // full error body (e.g. schedule conflicts)
  return error
}

// fetch wrapper: sends the login cookie, returns JSON, throws readable errors
export async function apiRequest(path, options = {}, fallbackMessage = 'Request failed.') {
  const headers = options.body ? { 'Content-Type': 'application/json', ...options.headers } : options.headers

  let response
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      credentials: 'include',
      ...options,
      headers,
    })
  } catch {
    throw new Error(UNAVAILABLE_MESSAGE)
  }

  let data
  try {
    data = await response.json()
  } catch {
    throw requestError(UNAVAILABLE_MESSAGE, response.status)
  }

  if (!response.ok) {
    throw requestError(
      response.status >= 500 ? UNAVAILABLE_MESSAGE : data?.message || fallbackMessage,
      response.status,
      response.status >= 500 ? undefined : data
    )
  }

  return data
}
