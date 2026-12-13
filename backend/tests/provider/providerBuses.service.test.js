import assert from 'node:assert/strict';
import test from 'node:test';
import { validateBus, fleetCounts, busCode } from '../../src/provider/modules/buses/providerBuses.service.js';

function fails(body, message, options) {
  assert.throws(() => validateBus(body, options), (err) => {
    assert.equal(err.statusCode, 400);
    assert.match(err.message, message);
    return true;
  });
}

test('busCode pads the id', () => {
  assert.equal(busCode(7), 'BUS-007');
  assert.equal(busCode(1234), 'BUS-1234');
});

test('cleans up a valid bus', () => {
  assert.deepEqual(
    validateBus({ license_plate: '  ht   104 ca ', capacity: '32' }),
    { license_plate: 'HT 104 CA', capacity: 32, status: 'available', home_depot_id: null }
  );
  assert.equal(validateBus({ license_plate: 'HT 1', capacity: 30, home_depot_id: '4' }).home_depot_id, 4);
  fails({ license_plate: 'HT 1', capacity: 30, home_depot_id: 'x' }, /valid depot/);
  // Arabic plates are fine
  assert.equal(validateBus({ license_plate: 'ق ط 1234', capacity: 40 }).license_plate, 'ق ط 1234');
});

test('rejects bad plates and capacity', () => {
  fails({ license_plate: ' ', capacity: 30 }, /License plate is required/);
  fails({ license_plate: 'A', capacity: 30 }, /2 to 30 characters/);
  fails({ license_plate: 'HT@104', capacity: 30 }, /letters, numbers/);
  fails({ license_plate: 'HT 104', capacity: 0 }, /1 to 200/);
  fails({ license_plate: 'HT 104', capacity: 12.5 }, /whole number/);
  fails({ license_plate: 'HT 104' }, /Capacity/);
});

test('retired is only allowed when editing', () => {
  fails({ license_plate: 'HT 104', capacity: 30, status: 'retired' }, /valid bus status/);
  assert.equal(validateBus({ license_plate: 'HT 104', capacity: 30, status: 'retired' }, { allowRetired: true }).status, 'retired');
  fails({ license_plate: 'HT 104', capacity: 30, status: 'flying' }, /valid bus status/, { allowRetired: true });
});

test('fleet counts for the 4 cards', () => {
  const counts = fleetCounts([
    { display_status: 'on_route', status: 'available', current_route: { route_id: 1 } },
    { display_status: 'delayed', status: 'available', current_route: { route_id: 2 } },
    { display_status: 'available', status: 'available', current_route: null },
    { display_status: 'maintenance', status: 'maintenance', current_route: null },
    { display_status: 'retired', status: 'retired', current_route: null },
  ]);
  assert.deepEqual(counts, { total: 4, on_route: 2, available: 1, maintenance: 1, retired: 1, active_routes: 2 });
});
