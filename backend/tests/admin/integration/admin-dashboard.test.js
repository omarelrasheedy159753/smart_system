import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import jwt from 'jsonwebtoken';
import app from '../../../src/app.js';
import pool from '../../../src/shared/config/db.js';
import { getDashboard } from '../../../src/admin/modules/dashboard/adminDashboard.repository.js';

process.env.JWT_SECRET = 'isolated-admin-dashboard-test-secret';
const asOf = new Date('2026-11-27T22:30:00Z'); // 28 November, 00:30 Cairo

test('admin dashboard aggregates real PostgreSQL rows and protects access', { timeout: 30000 }, async (t) => {
  const client = await pool.connect();
  const originalQuery = pool.query;
  let server;
  try {
    // These session-local tables shadow the application tables. No application
    // rows are changed, and the entire fixture is rolled back at the end.
    await client.query(`
      BEGIN;
      SET LOCAL TIME ZONE 'UTC';
      CREATE TEMP TABLE citizens (citizen_id int, full_name text, created_at timestamptz, account_status text) ON COMMIT DROP;
      CREATE TEMP TABLE providers (provider_id int) ON COMMIT DROP;
      CREATE TEMP TABLE service_bookings (booking_id int, citizen_id int, slot_id int, status text, created_at timestamptz, updated_at timestamptz) ON COMMIT DROP;
      CREATE TEMP TABLE service_slots (slot_id int, provider_service_id int, start_time timestamptz) ON COMMIT DROP;
      CREATE TEMP TABLE provider_services (provider_service_id int, service_id int) ON COMMIT DROP;
      CREATE TEMP TABLE services (service_id int, service_name text) ON COMMIT DROP;
      CREATE TEMP TABLE issues (issue_id int, citizen_id int, issue_type text, title text, issue_category text, status text, created_at timestamptz) ON COMMIT DROP;
      CREATE TEMP TABLE rounds (round_id int, status text, date_time_start timestamptz) ON COMMIT DROP;
      CREATE TEMP TABLE complaints (complaint_id int, citizen_id int, admin_id int, conversation_id int, subject text, description text, resolution_status text, created_at timestamptz, updated_at timestamptz) ON COMMIT DROP;
      CREATE TEMP TABLE messages (message_id int, conversation_id int, sender_role text, read_at timestamptz) ON COMMIT DROP;
      CREATE TEMP TABLE admin_provider_messages (message_id int, sender_role text, read_at timestamptz) ON COMMIT DROP;
    `);

    await t.test('empty data produces zero counts, six empty months and no fabricated activity', async () => {
      const d = await getDashboard(asOf, client);
      assert.deepEqual(d.citizens, { total: 0, new_this_month: 0, pending_approval: 0 });
      assert.equal(d.providers.total, 0);
      assert.deepEqual(d.requests, { active: 0, scheduled_today: 0 });
      assert.deepEqual(d.issues, { unresolved: 0, awaiting_response: 0 });
      assert.deepEqual(d.issue_status, { total: 0, resolved: 0, in_progress: 0, open: 0 });
      assert.deepEqual(d.transport, { delayed: 0, cancelled: 0 });
      assert.deepEqual(d.unread, { citizens: 0, providers: 0 });
      assert.deepEqual(d.recent_activity, []);
      assert.deepEqual(d.service_chart.map((m) => m.month), ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11']);
      assert.ok(d.service_chart.every((m) => m.requests === 0 && m.completed === 0));
    });

    await client.query(`
      INSERT INTO citizens VALUES
        (1, 'Test Citizen', '2026-10-31 22:00Z', 'active'),
        (2, 'Pending Citizen', '2026-11-27 22:10Z', 'pending'),
        (3, 'Earlier Citizen', '2026-10-31 21:59Z', 'active');
      INSERT INTO providers VALUES (1), (2);
      INSERT INTO service_slots VALUES
        (1, 1, '2026-11-27 22:00Z'), (2, 1, '2026-11-28 21:59Z'), (3, 1, '2026-11-28 22:00Z');
      INSERT INTO provider_services VALUES (1, 1);
      INSERT INTO services VALUES (1, 'Test service');
      INSERT INTO service_bookings VALUES
        (1, 1, 1, 'confirmed', '2026-11-01 00:00Z', '2026-11-01 00:00Z'),
        (2, 1, 2, 'in_progress', '2026-11-01 00:00Z', '2026-11-01 00:00Z'),
        (3, 1, 3, 'confirmed', '2026-11-01 00:00Z', '2026-11-01 00:00Z'),
        (4, 1, 1, 'pending', '2026-10-31 22:00Z', '2026-11-01 00:00Z'),
        (5, 1, 1, 'completed', '2026-10-31 21:59Z', '2026-11-01 00:00Z'),
        (6, 1, 1, 'cancelled', '2026-05-31 21:00Z', '2026-06-01 00:00Z'),
        (7, 1, 1, 'rejected', '2026-05-31 20:59Z', '2026-06-01 00:00Z');
      INSERT INTO issues VALUES
        (10001, 1, 'city', 'Boundary report', 'Roads', 'open', '2026-10-31 22:00Z'),
        (2, 1, 'city', 'In progress', 'Roads', 'in_progress', '2026-11-05 12:00Z'),
        (3, 1, 'city', 'Resolved', 'Roads', 'resolved', '2026-11-05 12:00Z'),
        (4, 1, 'city', 'Closed', 'Roads', 'closed', '2026-11-05 12:00Z'),
        (5, 1, 'home', 'Home report', 'Plumbing', 'open', '2026-11-05 12:00Z'),
        (6, 1, 'city', 'Older report', 'Roads', 'open', '2026-10-31 21:59Z');
      INSERT INTO rounds VALUES
        (1, 'delayed', '2026-11-27 22:00Z'), (2, 'cancelled', '2026-11-28 21:59Z'),
        (3, 'delayed', '2026-11-27 21:59Z'), (4, 'cancelled', '2026-11-28 22:00Z'),
        (5, 'completed', '2026-11-28 10:00Z');
      INSERT INTO complaints VALUES
        (1, 1, 1, 10, 'City ticket', 'Description', 'open', '2026-11-06 12:00Z', '2026-11-07 12:00Z'),
        (2, 1, NULL, 20, 'Provider ticket', 'Description', 'open', '2026-11-06 12:00Z', '2026-11-07 12:00Z');
      INSERT INTO messages VALUES
        (1, 10, 'citizen', NULL), (2, 10, 'admin', NULL),
        (3, 10, 'citizen', '2026-11-07 12:00Z'), (4, 20, 'citizen', NULL);
      INSERT INTO admin_provider_messages VALUES (1, 'provider', NULL), (2, 'admin', NULL), (3, 'provider', '2026-11-07 12:00Z');
    `);

    await t.test('totals, status groups and Cairo boundaries match the stored records', async () => {
      const d = await getDashboard(asOf, client);
      assert.deepEqual(d.citizens, { total: 3, new_this_month: 2, pending_approval: 1 });
      assert.equal(d.providers.total, 2);
      assert.deepEqual(d.requests, { active: 4, scheduled_today: 2 });
      assert.deepEqual(d.issues, { unresolved: 3, awaiting_response: 2 });
      assert.deepEqual(d.issue_status, { total: 4, resolved: 2, in_progress: 1, open: 1 });
      assert.deepEqual(d.transport, { delayed: 1, cancelled: 1 });
      assert.deepEqual(d.unread, { citizens: 1, providers: 1 });
      assert.deepEqual(d.service_chart.map(({ requests, completed }) => [requests, completed]), [[1, 0], [0, 0], [0, 0], [0, 0], [1, 1], [4, 0]]);
      assert.equal(d.recent_activity.length, 13);
      assert.ok(d.recent_activity.some((a) => a.reference === 'ISS-10001'));
      assert.ok(!d.recent_activity.some((a) => a.key === 'issue-5' || a.key === 'complaint-2'));
      const ticket = d.recent_activity.find((a) => a.key === 'complaint-1');
      assert.equal(ticket.href, '/messages/citizens/1');
      assert.equal(new Date(ticket.occurred_at).toISOString(), '2026-11-07T12:00:00.000Z');
      const times = d.recent_activity.map((a) => Date.parse(a.occurred_at));
      assert.deepEqual(times, [...times].sort((a, b) => b - a));
    });

    await t.test('month buckets cross the year boundary and activity is limited to the latest 20', async () => {
      await client.query(`INSERT INTO issues SELECT n, 1, 'city', 'Extra report', 'Roads', 'open', '2026-11-28 10:00Z'::timestamptz + n * interval '1 second' FROM generate_series(30, 60) n`);
      const d = await getDashboard(new Date('2027-01-15T12:00Z'), client);
      assert.deepEqual(d.service_chart.map((m) => m.month), ['2026-08', '2026-09', '2026-10', '2026-11', '2026-12', '2027-01']);
      assert.equal(d.recent_activity.length, 20);
      assert.equal(d.recent_activity[0].key, 'issue-60');
    });

    pool.query = (...args) => client.query(...args);
    server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const url = `http://127.0.0.1:${server.address().port}/api/admin/dashboard`;
    await t.test('HTTP route accepts only admins and disables response caching', async () => {
      for (const [role, expected] of [[null, 401], ['citizen', 403], ['provider', 403], ['employee', 403], ['admin', 200]]) {
        const token = role && jwt.sign({ role, id: 1 }, process.env.JWT_SECRET);
        const response = await fetch(url, { headers: token ? { Authorization: `Bearer ${token}` } : {}, signal: AbortSignal.timeout(5000) });
        assert.equal(response.status, expected, role || 'anonymous');
        const body = await response.json();
        if (role === 'admin') {
          assert.equal(response.headers.get('cache-control'), 'no-store');
          assert.equal(body.success, true);
          assert.equal(body.dashboard.citizens.total, 3);
          assert.ok(!JSON.stringify(body).includes('password'));
        }
      }
    });
  } finally {
    if (server) await new Promise((resolve) => server.close(resolve));
    pool.query = originalQuery;
    await client.query('ROLLBACK');
    client.release();
    await pool.end();
  }
});
