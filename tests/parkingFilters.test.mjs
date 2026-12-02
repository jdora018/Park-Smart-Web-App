import test from 'node:test';
import assert from 'node:assert/strict';
import { filterParkingSpots, spotTypeLabel } from '../src/lib/parkingFilters.ts';

const spots = Object.freeze([
  { id: 's1', label: 'A1', type: 'Standard', status: 'Available' },
  { id: 's2', label: 'A2', type: 'EV', status: 'Available' },
  { id: 's3', label: 'A3', type: 'EV', status: 'Reserved' },
  { id: 's4', label: 'A4', type: 'Handicap', status: 'Occupied' },
  { id: 's5', label: 'A5', type: 'Standard', status: 'Maintenance' },
].map(Object.freeze));

test('All includes unavailable spaces when available-only is off', () => {
  assert.deepEqual(filterParkingSpots(spots, 'All', false).map(s => s.id), ['s1', 's2', 's3', 's4', 's5']);
});

test('type filtering keeps both available and reserved EV spaces', () => {
  assert.deepEqual(filterParkingSpots(spots, 'EV', false).map(s => s.id), ['s2', 's3']);
});

test('available-only excludes reserved, occupied and maintenance spaces', () => {
  assert.deepEqual(filterParkingSpots(spots, 'All', true).map(s => s.id), ['s1', 's2']);
});

test('type and availability filters combine without including other types', () => {
  assert.deepEqual(filterParkingSpots(spots, 'EV', true).map(s => s.id), ['s2']);
});

test('accessible filter supports existing saved data and an empty result', () => {
  assert.deepEqual(filterParkingSpots(spots, 'Handicap', false).map(s => s.id), ['s4']);
  assert.deepEqual(filterParkingSpots(spots, 'Handicap', true), []);
  assert.equal(spotTypeLabel('Handicap'), 'Accessible');
});

test('filtering an empty lot is safe', () => {
  assert.deepEqual(filterParkingSpots([], 'All', false), []);
  assert.deepEqual(filterParkingSpots([], 'EV', true), []);
});

test('filtering does not mutate stored spaces or their status', () => {
  const before = JSON.stringify(spots);
  filterParkingSpots(spots, 'EV', true);
  assert.equal(JSON.stringify(spots), before);
});

test('switching lots applies the current filters only to the new lot', () => {
  const secondLot = [{ id: 'b1', label: 'B1', type: 'Standard', status: 'Available' }];
  assert.equal(filterParkingSpots(spots, 'EV', true).length, 1);
  assert.deepEqual(filterParkingSpots(secondLot, 'EV', true), []);
  assert.deepEqual(filterParkingSpots(secondLot, 'All', false).map(s => s.id), ['b1']);
});
