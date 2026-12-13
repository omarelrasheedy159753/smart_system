import assert from 'node:assert/strict';
import test from 'node:test';
import { validateDepot } from '../../src/provider/modules/depots/providerDepots.service.js';

const valid = { depot_name: '  Capital   Depot ', address: 'Near the CBD', lat: 30.0185, lng: 31.683, capacity: '20' };

function fails(body, message) {
  assert.throws(() => validateDepot(body), (err) => {
    assert.equal(err.statusCode, 400);
    assert.match(err.message, message);
    return true;
  });
}

test('cleans up a valid depot', () => {
  assert.deepEqual(validateDepot(valid), {
    depot_name: 'Capital Depot', address: 'Near the CBD', lat: 30.0185, lng: 31.683, capacity: 20, is_active: true,
  });
  // Capacity and address are optional
  const d = validateDepot({ ...valid, capacity: '', address: ' ' });
  assert.equal(d.capacity, null);
  assert.equal(d.address, null);
});

test('rejects bad depots', () => {
  fails({ ...valid, depot_name: 'A' }, /at least 2/);
  fails({ ...valid, lat: undefined }, /Pin the depot/);
  fails({ ...valid, lng: 500 }, /Pin the depot/);
  fails({ ...valid, capacity: 0 }, /1 to 1000/);
});

test('only editing can close a depot', () => {
  assert.equal(validateDepot({ ...valid, is_active: false }).is_active, true);
  assert.equal(validateDepot({ ...valid, is_active: false }, { editing: true }).is_active, false);
});
