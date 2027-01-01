import test from 'node:test';
import assert from 'node:assert/strict';
import { classify, summarise, cycle, longestGap, countGaps, type Reading } from '../src/occupancy.ts';

test('a count of zero is a valid observation', () => {
  assert.equal(classify(0), 'empty');
  assert.equal(classify(3), 'occupied');
});

test('bad sensor values cannot silently become empty rooms', () => {
  for (const value of [null, undefined, '0', false, -1, 0.1, Infinity, NaN, {}]) {
    assert.equal(classify(value), 'missing');
  }
});

test('missing samples reduce coverage without diluting occupancy', () => {
  assert.deepEqual(summarise([1, 0, null, 2].map(classify)), {
    occupied: 2, empty: 1, missing: 1, coverage: 75, occupancy: 67,
  });
});

test('an outage, a quiet day and an empty time range have different meanings', () => {
  assert.equal(summarise(['missing']).occupancy, null);
  assert.equal(summarise(['missing']).coverage, 0);
  assert.equal(summarise(['empty']).occupancy, 0);
  assert.equal(summarise([]).coverage, null);
  assert.equal(summarise([]).occupancy, null);
});

test('longest gap counts only consecutive missing readings', () => {
  assert.equal(longestGap(['missing', 'empty', 'missing', 'missing', 'occupied', 'missing']), 2);
  assert.equal(longestGap(['missing', 'empty', 'missing', 'missing']), 2);
  assert.equal(longestGap(['missing', 'missing', 'missing']), 3);
  assert.equal(longestGap(['empty', 'occupied']), 0);
  assert.equal(longestGap([]), 0);
});

test('distinct gaps count each run of missing readings once', () => {
  assert.equal(countGaps(['missing', 'missing', 'empty', 'missing']), 2);
  assert.equal(countGaps(['empty', 'missing', 'occupied', 'missing', 'empty']), 2);
  assert.equal(countGaps(['missing', 'missing']), 1);
  assert.equal(countGaps(['occupied', 'empty']), 0);
  assert.equal(countGaps([]), 0);
});

test('every timeline cell can return to its starting state', () => {
  const states: Reading[] = ['occupied', 'empty', 'missing'];
  for (const a of states) {
    assert.equal(new Set([a, cycle(a), cycle(cycle(a))]).size, 3);
    assert.equal(cycle(cycle(cycle(a))), a);
  }
});

test('all eight-slot timelines count every slot for coverage and only known slots for occupancy', () => {
  const values: Reading[] = ['occupied', 'empty', 'missing'];
  for (let n = 0; n < 3 ** 8; n++) {
    const slots = Array.from({length: 8}, (_, i) => values[Math.floor(n / 3 ** i) % 3]!);
    const result = summarise(slots);
    const valid = slots.filter(s => s !== 'missing');
    const occupied = valid.filter(s => s === 'occupied').length;
    assert.equal(result.occupied + result.empty + result.missing, slots.length);
    assert.equal(result.coverage, Math.round(100 * valid.length / slots.length));
    assert.equal(
      result.occupancy,
      valid.length === 0 ? null : Math.round(100 * occupied / valid.length),
      slots.join(', '),
    );
  }
});
