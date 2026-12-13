import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import jwt from 'jsonwebtoken';
import app from '../../../src/app.js';
import pool from '../../../src/shared/config/db.js';

process.env.JWT_SECRET = 'isolated-notifications-test-secret';

test('persisted admin notifications follow real events and keep independent read receipts', { timeout: 30000 }, async (t) => {
  const client = await pool.connect();
  const originalQuery = pool.query;
  const schema = `admin_notifications_test_${process.pid}_${Date.now()}`;
  let created = false;
  let server;
  try {
    await client.query(`CREATE SCHEMA "${schema}"`);
    created = true;
    await client.query(`SET search_path TO "${schema}"`);
    await client.query(`
      CREATE TABLE admins (admin_id int PRIMARY KEY);
      CREATE TABLE citizens (citizen_id int PRIMARY KEY, full_name text, account_status text, created_at timestamptz DEFAULT NOW());
      CREATE TABLE providers (provider_id int PRIMARY KEY, organization_name text);
      CREATE TABLE complaints (complaint_id int PRIMARY KEY, conversation_id int, citizen_id int, admin_id int, provider_id int);
      CREATE TABLE messages (message_id int PRIMARY KEY, conversation_id int, sender_role text, message_text text, sent_at timestamptz DEFAULT NOW(), read_at timestamptz, delivered_at timestamptz);
      CREATE TABLE admin_provider_messages (message_id int PRIMARY KEY, provider_id int, sender_role text, message_text text, sent_at timestamptz DEFAULT NOW(), read_at timestamptz);
      CREATE TABLE issues (issue_id int PRIMARY KEY, issue_type text, title text, issue_category text, description text, status text, created_at timestamptz DEFAULT NOW());
      INSERT INTO admins VALUES (1), (2);
      INSERT INTO citizens (citizen_id, full_name, account_status) VALUES (1, 'Pending Citizen', 'pending'), (2, 'Approved Citizen', 'approved');
      INSERT INTO providers VALUES (1, 'Example Provider');
      INSERT INTO complaints VALUES (1, 10, 2, 1, NULL), (2, 20, 2, NULL, 1);
      INSERT INTO messages (message_id, conversation_id, sender_role, message_text, read_at) VALUES
        (1, 10, 'citizen', 'Existing unread city message', NULL),
        (2, 20, 'citizen', 'Private provider complaint', NULL),
        (3, 10, 'citizen', 'Already read message', NOW());
      INSERT INTO admin_provider_messages (message_id, provider_id, sender_role, message_text, read_at) VALUES
        (1, 1, 'provider', 'Existing unread provider message', NULL),
        (2, 1, 'admin', 'Admin outbound message', NULL),
        (3, 1, 'provider', 'Already read provider message', NOW());
      INSERT INTO issues (issue_id, issue_type, title, description, status) VALUES
        (1, 'city', 'Open city report', 'Road needs repair', 'open'),
        (2, 'home', 'Private home report', 'Plumbing repair', 'open'),
        (3, 'city', 'Resolved city report', 'Already repaired', 'resolved');
    `);
    const migration = await readFile(new URL('../../../../admin-portal/database/migrations/004_admin_notifications.sql', import.meta.url), 'utf8');
    await client.query(migration);
    await client.query(migration);
    pool.query = (...args) => client.query(...args);
    server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const base = `http://127.0.0.1:${server.address().port}/api/admin/notifications`;
    const token = (role, id = 1) => jwt.sign({ role, id }, process.env.JWT_SECRET);
    const firstAdmin = token('admin');
    const secondAdmin = token('admin', 2);
    async function request(path = '', method = 'GET', credential = firstAdmin) {
      const response = await fetch(`${base}${path}`, { method, headers: credential ? { Authorization: `Bearer ${credential}` } : {}, signal: AbortSignal.timeout(5000) });
      return { status: response.status, body: await response.json(), headers: response.headers };
    }
    const count = async () => (await client.query('SELECT count(*)::int AS total FROM admin_notifications')).rows[0].total;

    await t.test('migration backfills only outstanding real work and is safe to re-run', async () => {
      const response = await request();
      assert.equal(response.status, 200);
      assert.equal(response.headers.get('cache-control'), 'no-store');
      assert.equal(response.body.total, 4);
      assert.equal(response.body.unread, 4);
      assert.deepEqual(response.body.notifications.map((n) => n.event_type).sort(), ['citizen_message', 'citizen_registration', 'city_issue', 'provider_message']);
      assert.ok(!JSON.stringify(response.body).includes('Private'));
    });

    await t.test('all four event types create notifications without outbound or receipt duplicates', async () => {
      await client.query(`
        INSERT INTO citizens (citizen_id, full_name, account_status) VALUES (3, 'New Applicant', 'pending'), (4, 'Approved Import', 'approved');
        INSERT INTO messages (message_id, conversation_id, sender_role, message_text) VALUES
          (4, 10, 'citizen', 'New message to the city'), (5, 20, 'citizen', 'Provider only'), (6, 10, 'admin', 'Admin reply');
        UPDATE messages SET delivered_at = NOW() WHERE message_id = 4;
        INSERT INTO admin_provider_messages (message_id, provider_id, sender_role, message_text) VALUES
          (4, 1, 'provider', 'New provider message'), (5, 1, 'admin', 'Outbound provider message');
        INSERT INTO issues (issue_id, issue_type, title, description, status) VALUES
          (4, 'city', 'New city report', 'Detailed description', 'open'), (5, 'home', 'New home report', 'Home issue', 'open');
      `);
      assert.equal(await count(), 8);
      const items = (await request()).body.notifications;
      assert.equal(items.find((n) => n.event_type === 'citizen_message' && n.source_id === 4).href, '/messages/citizens/1');
      assert.equal(items.find((n) => n.event_type === 'provider_message' && n.source_id === 4).href, '/messages/providers/1');
      assert.equal(items.find((n) => n.event_type === 'citizen_registration' && n.source_id === 3).href, '/citizens/approvals');
      assert.equal(items.find((n) => n.event_type === 'city_issue' && n.source_id === 4).href, '/city-issues');
      await client.query(`BEGIN; INSERT INTO messages (message_id, conversation_id, sender_role, message_text) VALUES (7, 10, 'citizen', 'Rolled back'); ROLLBACK;`);
      assert.equal(await count(), 8);
    });

    await t.test('all notification endpoints require an administrator', async () => {
      for (const [credential, expected] of [[null, 401], [token('citizen'), 403], [token('provider'), 403], [token('employee'), 403]]) {
        for (const [path, method] of [['', 'GET'], ['/unread', 'GET'], ['/read-all', 'PATCH'], ['/1/read', 'PATCH']]) {
          assert.equal((await request(path, method, credential)).status, expected);
        }
      }
    });

    await t.test('read state persists, is idempotent and belongs to the signed-in admin', async () => {
      const n = (await request()).body.notifications.find((n) => n.event_type === 'citizen_message' && n.source_id === 4);
      const first = await request(`/${n.notification_id}/read`, 'PATCH');
      assert.equal(first.status, 200);
      assert.equal(first.body.unread, 7);
      const duplicate = await request(`/${n.notification_id}/read`, 'PATCH');
      assert.equal(duplicate.body.notification.read_at, first.body.notification.read_at);
      assert.equal((await request('?status=unread')).body.total, 7);
      assert.equal((await request('/unread')).body.unread, 7);
      assert.equal((await request('/unread', 'GET', secondAdmin)).body.unread, 8);
      assert.equal((await client.query('SELECT read_at FROM messages WHERE message_id = 4')).rows[0].read_at, null);
      await client.query(migration);
      assert.equal((await request('/unread')).body.unread, 7);
      assert.equal(await count(), 8);
    });

    await t.test('mark all clears only this admin and future events stay unread', async () => {
      assert.equal((await request('/read-all', 'PATCH')).body.unread, 0);
      assert.equal((await request('?status=unread')).body.notifications.length, 0);
      assert.equal((await request('/unread', 'GET', secondAdmin)).body.unread, 8);
      await client.query("INSERT INTO messages (message_id, conversation_id, sender_role, message_text) VALUES (7, 10, 'citizen', 'New after mark all')");
      assert.equal((await request('/unread')).body.unread, 1);
      assert.equal((await request('/unread', 'GET', secondAdmin)).body.unread, 9);
    });

    await t.test('pagination covers all records and invalid requests do not change read state', async () => {
      await client.query(`INSERT INTO admin_provider_messages (message_id, provider_id, sender_role, message_text)
        SELECT n, 1, 'provider', 'Pagination message ' || n FROM generate_series(10, 39) n`);
      const first = (await request()).body;
      const second = (await request('?page=2')).body;
      assert.equal(first.total, 39);
      assert.equal(first.notifications.length, 25);
      assert.equal(second.notifications.length, 14);
      assert.equal(new Set([...first.notifications, ...second.notifications].map((n) => n.notification_id)).size, 39);
      for (const path of ['?page=0', '?page=abc', '?page=1.5', '?page=100001', '?status=invalid']) assert.equal((await request(path)).status, 400);
      for (const id of ['0', '-1', 'bad', '2147483648', '99999']) assert.equal((await request(`/${id}/read`, 'PATCH')).status, 404);
      assert.equal((await request('/unread')).body.unread, 31);
    });
  } finally {
    if (server) await new Promise((resolve) => server.close(resolve));
    pool.query = originalQuery;
    await client.query('ROLLBACK');
    await client.query('RESET search_path');
    if (created) await client.query(`DROP SCHEMA "${schema}" CASCADE`);
    client.release(true);
    await pool.end();
  }
});
