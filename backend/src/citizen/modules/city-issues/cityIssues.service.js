// modules/city-issues/cityIssues.service.js — validates and saves issue reports
import { AppError } from '../../../shared/middleware/error.middleware.js';
import * as repo from './cityIssues.repository.js';
import { checkFiles, sendIssueFile } from '../../../shared/modules/issue-images/issueImages.js';

// Must match the categories on the Report Issue page
export const CITY_CATEGORIES = [
  'Roads & sidewalks',
  'Street lighting',
  'Parks & green spaces',
  'Waste & recycling',
  'Water & drainage',
  'Public safety',
];
export const HOME_CATEGORIES = [
  'Electrical',
  'Plumbing',
  'Heating & cooling',
  'Structural damage',
  'Pest control',
  'Other home issue',
];
export const CATEGORIES = [...CITY_CATEGORIES, ...HOME_CATEGORIES];

// 'city' or 'home', stored in issues.issue_type
export const issueType = (category) => (HOME_CATEGORIES.includes(category) ? 'home' : 'city');

const LIMITS = {
  title: { min: 3, max: 300 },
  description: { min: 10, max: 5000 },
  location: { min: 3, max: 255 },
};

function text(value, field, label) {
  const clean = typeof value === 'string' ? value.trim() : '';
  const { min, max } = LIMITS[field];
  if (!clean) throw new AppError(`${label} is required.`, 400);
  if (clean.length < min) throw new AppError(`${label} must be at least ${min} characters.`, 400);
  if (clean.length > max) throw new AppError(`${label} must be ${max} characters or less.`, 400);
  return clean;
}

function coordinate(value, min, max) {
  const n = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (typeof n !== 'number' || !Number.isFinite(n) || n < min || n > max) {
    throw new AppError('Pin the location on the map.', 400);
  }
  return n;
}

// ISS-0001 style reference shown to the citizen
export function issueReference(issueId) {
  return `ISS-${String(issueId).padStart(4, '0')}`;
}

export async function reportIssue(citizenId, body = {}, uploads = []) {
  const title = text(body.title, 'title', 'Issue title');
  const description = text(body.description, 'description', 'Description');
  const location = text(body.location, 'location', 'Location');

  const category = typeof body.category === 'string' ? body.category.trim() : '';
  if (!CATEGORIES.includes(category)) {
    throw new AppError('Choose a valid category.', 400);
  }

  const latitude = coordinate(body.latitude, -90, 90);
  const longitude = coordinate(body.longitude, -180, 180);
  const files = checkFiles(uploads);

  const issue = await repo.createIssue({
    citizenId, title, category, type: issueType(category), description, location, latitude, longitude,
  }, files);

  return { ...issue, reference: issueReference(issue.issue_id) };
}

// A citizen can open only the files of their own reports
export async function sendOwnFile(citizenId, issueIdValue, imageId, res) {
  const issueId = Number(issueIdValue);
  if (!Number.isInteger(issueId) || issueId <= 0 || issueId > 2147483647 || !(await repo.issueBelongsTo(citizenId, issueId))) {
    throw new AppError('File not found.', 404);
  }
  await sendIssueFile(res, issueId, imageId);
}
