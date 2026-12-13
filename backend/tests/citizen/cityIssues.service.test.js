import assert from 'node:assert/strict';
import test from 'node:test';
import { reportIssue, issueReference } from '../../src/citizen/modules/city-issues/cityIssues.service.js';

const valid = {
  title: 'Pothole on Tahrir Street',
  category: 'Roads & sidewalks',
  description: 'A deep pothole in the right lane.',
  location: 'Tahrir Square, Downtown, Cairo',
  latitude: 30.0444,
  longitude: 31.2357,
};

// Every case below fails validation before anything is written to the DB
async function rejects(body, message) {
  await assert.rejects(() => reportIssue(1, body), (err) => {
    assert.equal(err.statusCode, 400);
    assert.match(err.message, message);
    return true;
  });
}

test('issueReference pads the id', () => {
  assert.equal(issueReference(7), 'ISS-0007');
  assert.equal(issueReference(12345), 'ISS-12345');
});

test('rejects missing or short text fields', async () => {
  await rejects({ ...valid, title: '  ' }, /Issue title is required/);
  await rejects({ ...valid, title: 'ab' }, /at least 3/);
  await rejects({ ...valid, description: 'short' }, /at least 10/);
  await rejects({ ...valid, location: 'x'.repeat(256) }, /255 characters or less/);
});

test('rejects an unknown category', async () => {
  await rejects({ ...valid, category: 'Aliens' }, /valid category/);
});

test('rejects a missing or invalid map pin', async () => {
  await rejects({ ...valid, latitude: undefined }, /Pin the location/);
  await rejects({ ...valid, latitude: 91 }, /Pin the location/);
  await rejects({ ...valid, longitude: 'abc' }, /Pin the location/);
  await rejects({ ...valid, longitude: null }, /Pin the location/);
});
