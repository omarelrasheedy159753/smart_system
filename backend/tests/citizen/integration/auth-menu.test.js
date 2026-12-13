import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import test from 'node:test';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import app from '../../../src/app.js';
import pool from '../../../src/shared/config/db.js';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'isolated-integration-test-secret';

test('authentication and menu API against isolated PostgreSQL tables', { timeout: 30000 }, async (t) => {
  const originalQuery = pool.query;
  let client;
  let server;

  try {
    client = await pool.connect();
    await client.query('BEGIN');
    // This schema and all test data are removed by ROLLBACK, even on failure.
    const schema = `auth_menu_test_${process.pid}_${Date.now()}`;
    await client.query(`CREATE SCHEMA "${schema}"`);
    await client.query(`SET LOCAL search_path TO "${schema}"`);
    for (const migration of ['001_citizen_tables.sql', '003_menu_items.sql']) {
      const sql = await readFile(new URL(`../../../../citizen-portal/database/migrations/${migration}`, import.meta.url), 'utf8');
      await client.query(sql);
    }
    // Route every repository query through the same isolated transaction.
    pool.query = (...args) => client.query(...args);

    server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const baseUrl = `http://127.0.0.1:${server.address().port}`;
    const email = 'auth-menu-test@example.invalid';
    const password = 'LabPassword@123';
    let token;
    let cookie;
    let citizenId;
    let itemId;
    let passwordStorage;
    const responses = [];

    async function request(method, path, { body, authorization, cookie: requestCookie } = {}) {
      const headers = {};
      if (body !== undefined) headers['Content-Type'] = 'application/json';
      if (authorization !== undefined) headers.Authorization = authorization;
      if (requestCookie) headers.Cookie = requestCookie;
      const response = await fetch(`${baseUrl}${path}`, {
        method, headers, body: body === undefined ? undefined : JSON.stringify(body),
      });
      const responseBody = await response.json();
      responses.push({
        method, path,
        authentication: authorization !== undefined ? 'Authorization header' : requestCookie ? 'Cookie' : 'None',
        status: response.status,
        response: responseBody.token ? { ...responseBody, token: '[JWT omitted from saved report]' } : responseBody,
      });
      return { status: response.status, body: responseBody, cookie: response.headers.get('set-cookie') };
    }

    await t.test('registration rejects missing required fields', async () => {
      assert.equal((await request('POST', '/api/auth/citizen/register', { body: { email, password } })).status, 400);
    });
    await t.test('registration returns a JWT, cookie, and safe citizen data', async () => {
      const result = await request('POST', '/api/auth/citizen/register', {
        body: { full_name: 'Lab Test Citizen', email, password },
      });
      assert.equal(result.status, 201);
      assert.equal(result.body.citizen.email, email);
      assert.equal(result.body.citizen.password_hash, undefined);
      assert.equal(result.body.citizen.password, undefined);
      assert.equal(typeof result.body.token, 'string');
      assert.match(result.cookie, /HttpOnly/i);
      token = result.body.token;
      citizenId = result.body.citizen.citizen_id;
      cookie = result.cookie.split(';')[0];
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      assert.equal(payload.id, citizenId);
      assert.ok(payload.exp > payload.iat);
    });
    await t.test('database stores a bcrypt hash matching the submitted password', async () => {
      const { rows } = await client.query('SELECT password_hash FROM citizens WHERE citizen_id = $1', [citizenId]);
      passwordStorage = {
        algorithm: 'bcrypt',
        cost: bcrypt.getRounds(rows[0].password_hash),
        plaintextStored: rows[0].password_hash === password,
        passwordComparisonPassed: await bcrypt.compare(password, rows[0].password_hash),
      };
      assert.equal(passwordStorage.plaintextStored, false);
      assert.match(rows[0].password_hash, /^\$2[aby]\$12\$/);
      assert.equal(passwordStorage.passwordComparisonPassed, true);
    });
    await t.test('duplicate registration returns 409', async () => {
      const result = await request('POST', '/api/auth/citizen/register', {
        body: { full_name: 'Duplicate Citizen', email, password },
      });
      assert.equal(result.status, 409);
    });
    await t.test('public login returns JWT and cookie with valid credentials', async () => {
      const result = await request('POST', '/api/auth/citizen/login', { body: { email, password } });
      assert.equal(result.status, 200);
      assert.equal(result.body.citizen.password_hash, undefined);
      token = result.body.token;
      assert.equal(jwt.verify(token, process.env.JWT_SECRET).id, citizenId);
      assert.match(result.cookie, /HttpOnly/i);
    });
    await t.test('login rejects an incorrect password', async () => {
      assert.equal((await request('POST', '/api/auth/citizen/login', { body: { email, password: 'WrongPassword@123' } })).status, 401);
    });
    await t.test('login rejects an unregistered email', async () => {
      assert.equal((await request('POST', '/api/auth/citizen/login', { body: { email: 'unknown@example.invalid', password } })).status, 401);
    });
    await t.test('login rejects missing credentials', async () => {
      assert.equal((await request('POST', '/api/auth/citizen/login', { body: { email } })).status, 400);
    });
    await t.test('Bearer authentication attaches the citizen ID used by /me', async () => {
      const result = await request('GET', '/api/auth/citizen/me', { authorization: `Bearer ${token}` });
      assert.equal(result.status, 200);
      assert.equal(result.body.citizen.citizen_id, citizenId);
    });
    await t.test('existing cookie authentication still works', async () => {
      assert.equal((await request('GET', '/api/auth/citizen/me', { cookie })).status, 200);
    });
    for (const [name, authorization] of [
      ['invalid', 'Bearer not-a-token'],
      ['expired', `Bearer ${jwt.sign({ id: citizenId }, process.env.JWT_SECRET, { expiresIn: -1 })}`],
      ['wrong signature', `Bearer ${jwt.sign({ id: citizenId }, 'wrong-secret', { expiresIn: '1h' })}`],
      ['missing token', 'Bearer '],
    ]) {
      await t.test(`${name} Bearer token returns 401`, async () => {
        assert.equal((await request('GET', '/api/menu', { authorization })).status, 401);
      });
    }
    await t.test('an invalid Bearer header cannot fall back to a valid cookie', async () => {
      assert.equal((await request('GET', '/api/menu', { authorization: 'Bearer bad', cookie })).status, 401);
    });
    await t.test('authenticated GET lists menu items', async () => {
      const result = await request('GET', '/api/menu', { authorization: `Bearer ${token}` });
      assert.equal(result.status, 200);
      assert.deepEqual(result.body.items, []);
    });
    await t.test('authenticated POST creates and persists a menu item', async () => {
      const result = await request('POST', '/api/menu', {
        authorization: `Bearer ${token}`, body: { name: ' Soup ', description: ' Daily soup ', price: 25.5 },
      });
      assert.equal(result.status, 201);
      itemId = result.body.item.id;
      assert.deepEqual(result.body.item, { id: itemId, name: 'Soup', description: 'Daily soup', price: 25.5 });
      const { rows } = await client.query('SELECT name FROM menu_items WHERE id = $1', [itemId]);
      assert.equal(rows[0].name, 'Soup');
    });
    for (const [method, path] of [
      ['GET', '/api/menu'], ['GET', '/api/menu/1'], ['POST', '/api/menu'],
      ['PUT', '/api/menu/1'], ['DELETE', '/api/menu/1'],
    ]) {
      await t.test(`${method} ${path} rejects requests without a header or cookie`, async () => {
        const result = await request(method, path, {
          body: ['POST', 'PUT'].includes(method) ? { name: 'Unauthorized', price: 1 } : undefined,
        });
        assert.equal(result.status, 401);
      });
    }
    await t.test('authenticated GET retrieves a specific item', async () => {
      const result = await request('GET', `/api/menu/${itemId}`, { authorization: `Bearer ${token}` });
      assert.equal(result.status, 200);
      assert.equal(result.body.item.name, 'Soup');
    });
    await t.test('authenticated PUT updates an item', async () => {
      const result = await request('PUT', `/api/menu/${itemId}`, {
        authorization: `Bearer ${token}`, body: { name: 'Updated Soup', price: 30 },
      });
      assert.equal(result.status, 200);
      assert.equal(result.body.item.name, 'Updated Soup');
      assert.equal(result.body.item.price, 30);
      assert.equal(result.body.item.description, '');
    });
    for (const id of ['0', '-1', 'abc', '1.5', '1e0', '2147483648']) {
      await t.test(`invalid item ID ${id} returns 400`, async () => {
        assert.equal((await request('GET', `/api/menu/${id}`, { authorization: `Bearer ${token}` })).status, 400);
      });
    }
    for (const [name, body] of [
      ['blank name', { name: ' ', price: 10 }],
      ['long name', { name: 'x'.repeat(151), price: 10 }],
      ['missing price', { name: 'Soup' }],
      ['negative price', { name: 'Soup', price: -1 }],
      ['text price', { name: 'Soup', price: '10' }],
      ['excess decimal places', { name: 'Soup', price: 10.001 }],
      ['out-of-range price', { name: 'Soup', price: 100000000 }],
      ['non-text description', { name: 'Soup', description: 123, price: 10 }],
      ['oversized description', { name: 'Soup', description: 'x'.repeat(2001), price: 10 }],
      ['array body', []],
    ]) {
      await t.test(`${name} returns 400`, async () => {
        assert.equal((await request('POST', '/api/menu', { authorization: `Bearer ${token}`, body })).status, 400);
      });
    }
    await t.test('unknown items return 404 for GET, PUT, and DELETE', async () => {
      for (const method of ['GET', 'PUT', 'DELETE']) {
        const result = await request(method, '/api/menu/2147483647', {
          authorization: `Bearer ${token}`, body: method === 'PUT' ? { name: 'Missing', price: 1 } : undefined,
        });
        assert.equal(result.status, 404);
      }
    });
    await t.test('authenticated DELETE removes an item', async () => {
      assert.equal((await request('DELETE', `/api/menu/${itemId}`, { authorization: `Bearer ${token}` })).status, 200);
      assert.equal((await request('GET', `/api/menu/${itemId}`, { authorization: `Bearer ${token}` })).status, 404);
    });

    if (process.env.WRITE_API_REPORT === '1') {
      const directory = new URL('../../../docs/', import.meta.url);
      await mkdir(directory, { recursive: true });
      await writeFile(new URL('api-test-results.json', directory), JSON.stringify({
        runner: 'Node.js test runner with real HTTP requests and PostgreSQL',
        isolation: 'Temporary schema inside a transaction; rolled back after testing',
        passwordStorage,
        responses,
      }, null, 2) + '\n');
    }
  } finally {
    if (server) {
      await new Promise((resolve, reject) => server.close((err) => err ? reject(err) : resolve()));
    }
    pool.query = originalQuery;
    try {
      if (client) await client.query('ROLLBACK');
    } finally {
      if (client) client.release();
      await pool.end();
    }
  }
});
