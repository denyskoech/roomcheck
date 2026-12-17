import test from 'node:test';
import assert from 'node:assert/strict';
import { cases } from '../docs/checks.js';
import { defaults, readScenario, scenarioQuery, MAX_PEOPLE } from '../docs/state.js';
import { NOW, END, snapshot } from '../docs/office.js';
import { findRooms, reserve, durations } from '../docs/rules.js';

for (const [name, calculate, expected] of cases) {
  test(name, () => assert.strictEqual(calculate(), expected));
}

test('All 384 filter combinations round-trip and yield only bookable matches', () => {
  for (let people = 1; people <= MAX_PEOPLE; people++) {
    for (const minutes of durations) {
      for (let flags = 0; flags < 8; flags++) {
        const request = { ...defaults, people, minutes,
          screen: Boolean(flags & 1), camera: Boolean(flags & 2), outage: Boolean(flags & 4) };
        assert.deepEqual(readScenario(scenarioQuery(request)), request);
        const rooms = snapshot(request.outage);
        const { matches, all } = findRooms(rooms, request, NOW, END);
        const ids = matches.map(item => item.room.id);
        for (const { room } of all) {
          const attempt = reserve(room.id, rooms, request, NOW, END);
          assert.equal(Boolean(attempt.booking), ids.includes(room.id));
        }
        for (const { room, status } of matches) {
          assert.ok(room.seats >= people && room.online && room.occupied === false);
          assert.ok(status.until >= NOW + minutes);
          assert.ok(!request.screen || room.equipment.includes('screen'));
          assert.ok(!request.camera || room.equipment.includes('camera'));
        }
      }
    }
  }
});

test('Cancelling restores the original recommendation without mutating the fixture', () => {
  const office = snapshot(false);
  const original = JSON.stringify(office);
  const { booking } = reserve('harbor', office, defaults, NOW, END);
  assert.equal(findRooms(office, defaults, NOW, END, booking).best.room.id, 'cloud');
  assert.equal(findRooms(office, defaults, NOW, END, null).best.room.id, 'harbor');
  assert.equal(JSON.stringify(office), original);
});
