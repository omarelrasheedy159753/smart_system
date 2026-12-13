import assert from 'node:assert/strict';
import test from 'node:test';
import jwt from 'jsonwebtoken';
import { authenticate } from '../../src/citizen/middleware/auth.middleware.js';
import { errorHandler } from '../../src/shared/middleware/error.middleware.js';

process.env.JWT_SECRET = 'middleware-test-secret';
process.env.NODE_ENV = 'test';

const claims = { id: 42, email: 'middleware@example.invalid', role: 'citizen' };
const valid = jwt.sign(claims, process.env.JWT_SECRET, { expiresIn: '1h' });
const expired = jwt.sign(claims, process.env.JWT_SECRET, { expiresIn: -1 });
const wrongSignature = jwt.sign(claims, 'another-test-secret', { expiresIn: '1h' });

function run(req) {
  let status = 200;
  let body;
  let nextCalls = 0;
  authenticate(req, {}, (err) => {
    nextCalls++;
    if (err) {
      errorHandler(err, req, {
        status(value) { status = value; return this; },
        json(value) { body = value; return this; },
      }, () => {});
    }
  });
  assert.equal(nextCalls, 1);
  return { status, body, user: req.user };
}

const rejected = [
  ['no header or cookie', {}],
  ['empty Authorization header', { headers: { authorization: '' } }],
  ['missing Bearer token', { headers: { authorization: 'Bearer ' } }],
  ['wrong authorization scheme', { headers: { authorization: `Basic ${valid}` } }],
  ['extra token in header', { headers: { authorization: `Bearer ${valid} extra` } }],
  ['invalid Bearer token', { headers: { authorization: 'Bearer not-a-token' } }],
  ['expired Bearer token', { headers: { authorization: `Bearer ${expired}` } }],
  ['wrong Bearer signature', { headers: { authorization: `Bearer ${wrongSignature}` } }],
  ['invalid cookie token', { cookies: { token: 'not-a-token' } }],
  ['expired cookie token', { cookies: { token: expired } }],
  ['invalid header with valid cookie', { headers: { authorization: 'Bearer bad' }, cookies: { token: valid } }],
  ['malformed header with valid cookie', { headers: { authorization: 'Basic bad' }, cookies: { token: valid } }],
];

for (const [name, req] of rejected) {
  test(`rejects ${name}`, () => {
    const result = run(req);
    assert.equal(result.status, 401);
    assert.equal(result.body.success, false);
    assert.equal(result.user, undefined);
  });
}

test('rejects a provider token on citizen routes', () => {
  const providerToken = jwt.sign({ id: 42, email: 'p@example.invalid', role: 'provider' }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const result = run({ headers: { authorization: `Bearer ${providerToken}` } });
  assert.equal(result.status, 403);
  assert.equal(result.user, undefined);
});

for (const [name, req] of [
  ['Bearer token', { headers: { authorization: `Bearer ${valid}` } }],
  ['case-insensitive Bearer scheme', { headers: { authorization: `bearer ${valid}` } }],
  ['portal cookie', { cookies: { token: valid } }],
  ['valid header with invalid cookie', { headers: { authorization: `Bearer ${valid}` }, cookies: { token: 'bad' } }],
]) {
  test(`accepts ${name} and attaches claims`, () => {
    const result = run(req);
    assert.equal(result.status, 200);
    assert.equal(result.user.id, claims.id);
    assert.equal(result.user.email, claims.email);
    assert.equal(result.user.role, claims.role);
  });
}
