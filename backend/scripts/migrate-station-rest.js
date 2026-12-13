// Sets every route's station rest to 4 minutes, allows station-loop buses to leave a few
// minutes apart (018), and rebuilds each active route's future trips with the continuous,
// staggered loop (same steps the provider portal uses when a route is saved).
import { readFile } from 'node:fs/promises';
import pool from '../src/shared/config/db.js';
import * as repo from '../src/provider/modules/routes/providerRoutes.repository.js';
import { generateTrips } from '../src/provider/modules/routes/providerRoutes.service.js';

try {
  await pool.query(await readFile(new URL('../../provider-portal/database/migrations/017_station_rest_4_minutes.sql', import.meta.url), 'utf8'));
  await pool.query(await readFile(new URL('../../provider-portal/database/migrations/018_loop_departures_1_minute_gap.sql', import.meta.url), 'utf8'));
  const { rows: routes } = await pool.query(`SELECT * FROM routes WHERE is_active AND frequency_minutes IS NOT NULL ORDER BY route_id`);
  for (const route of routes) {
    const busIds = (await repo.findRouteBuses(route.route_id)).filter((b) => b.status === 'available').map((b) => b.bus_id);
    const db = await repo.getClient();
    try {
      await db.query('BEGIN');
      await repo.deleteFutureTrips(db, route.route_id);
      const created = busIds.length ? await generateTrips(db, route.route_id, {
        service_start: route.service_start,
        service_end: route.service_end,
        frequency_minutes: route.frequency_minutes,
        service_days: route.service_days,
        restMinutes: route.rest_minutes,
        depotOutMinutes: route.depot_out_minutes,
        depotInMinutes: route.depot_in_minutes,
      }, route.trip_minutes, busIds) : 0;
      await db.query('COMMIT');
      console.log(`${route.route_name}: rest ${route.rest_minutes} min, ${created} future trips rebuilt`);
    } catch (err) {
      await db.query('ROLLBACK');
      throw err;
    } finally {
      db.release();
    }
  }
  console.log('Station rest is now 4 minutes.');
} catch (err) {
  console.error('Station rest migration failed:', err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
