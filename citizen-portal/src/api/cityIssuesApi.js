import { apiRequest } from './client.js';

const BASE_URL = '/city-issues';

// Limits must match the backend (modules/issue-images)
export const MAX_ISSUE_FILES = 5;
export const MAX_ISSUE_FILE_BYTES = 10 * 1024 * 1024;
export const ISSUE_FILE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// Save a new issue report with its photos/files:
// { title, category, description, location, latitude, longitude }, [File]
export async function createCityIssue(report, files = []) {
  const body = new FormData();
  Object.entries(report).forEach(([key, value]) => body.append(key, String(value)));
  files.forEach((file) => body.append('photos', file, file.name));
  // No Content-Type header: the browser sets the multipart boundary itself
  const data = await apiRequest(BASE_URL, {
    method: 'POST',
    credentials: 'include',
    body,
  }, 'Failed to submit your report.');
  return data.issue;
}
