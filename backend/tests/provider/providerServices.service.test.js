import assert from 'node:assert/strict';
import test from 'node:test';
import jwt from 'jsonwebtoken';
import { validateService } from '../../src/provider/modules/services/providerServices.service.js';
import { authenticateProvider } from '../../src/provider/middleware/provider.middleware.js';

process.env.JWT_SECRET = 'provider-test-secret';

const valid = {
  service_name: 'Emergency leak repair',
  description: 'Fast response for burst pipes.',
  category: 'Home maintenance',
  service_area: 'Cairo',
  price: '40',
  price_unit: 'visit',
  available_days: 'Daily',
  operating_hours: '08:00–20:00',
};

function fails(body, message) {
  assert.throws(() => validateService(body), (err) => {
    assert.equal(err.statusCode, 400);
    assert.match(err.message, message);
    return true;
  });
}

test('accepts a valid service and cleans it up', () => {
  const s = validateService({ ...valid, service_name: '  Leak repair  ', price: '12.345' });
  assert.equal(s.service_name, 'Leak repair');
  assert.equal(s.price, 12.35);
  assert.equal(s.is_active, true);
});

test('is_active is only false when sent as false', () => {
  assert.equal(validateService({ ...valid, is_active: false }).is_active, false);
  assert.equal(validateService({ ...valid, is_active: 'false' }).is_active, false);
  assert.equal(validateService({ ...valid, is_active: true }).is_active, true);
});

test('rejects missing or invalid fields', () => {
  fails({ ...valid, service_name: ' ' }, /Service name is required/);
  fails({ ...valid, description: 'short' }, /at least 10/);
  fails({ ...valid, category: 'Space travel' }, /valid category/);
  fails({ ...valid, price: '-1' }, /cannot be negative/);
  fails({ ...valid, price: 'abc' }, /must be a number/);
  fails({ ...valid, price_unit: 'year' }, /valid price unit/);
  fails({ ...valid, available_days: 'Sometimes' }, /valid availability/);
  fails({ ...valid, operating_hours: '' }, /Operating hours is required/);
});

test('operating hours are optional for "By appointment"', () => {
  const s = validateService({ ...valid, available_days: 'By appointment', operating_hours: '' });
  assert.equal(s.operating_hours, null);
});

function runAuth(req) {
  let error;
  authenticateProvider(req, {}, (err) => { error = err; });
  return { error, provider: req.provider };
}

test('provider check accepts only provider tokens', () => {
  const provider = jwt.sign({ id: 1, email: 'p@example.invalid', role: 'provider' }, process.env.JWT_SECRET);
  const citizen = jwt.sign({ id: 1, email: 'c@example.invalid', role: 'citizen' }, process.env.JWT_SECRET);

  const ok = runAuth({ cookies: { provider_token: provider } });
  assert.equal(ok.error, undefined);
  assert.equal(ok.provider.id, 1);

  assert.equal(runAuth({ cookies: { provider_token: citizen } }).error.statusCode, 403);
  assert.equal(runAuth({ cookies: { token: provider } }).error.statusCode, 401);
  assert.equal(runAuth({}).error.statusCode, 401);
});
