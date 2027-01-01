/** Each sample represents an equal interval in a single room. */
export type Reading = 'empty' | 'occupied' | 'missing';

export type Summary = {
  occupied: number;
  empty: number;
  missing: number;
  coverage: number | null;
  occupancy: number | null;
};

export function classify(count: unknown): Reading {
  if (typeof count !== 'number' || !Number.isSafeInteger(count) || count < 0) {
    return 'missing';
  }
  return count === 0 ? 'empty' : 'occupied';
}

function percentage(part: number, total: number): number | null {
  return total === 0 ? null : Math.round(100 * part / total);
}

export function summarise(readings: readonly Reading[]): Summary {
  const counts: Record<Reading, number> = { occupied: 0, empty: 0, missing: 0 };
  for (const reading of readings) counts[reading]++;
  const known = counts.occupied + counts.empty;
  return {
    ...counts,
    coverage: percentage(known, readings.length),
    // A disconnected sensor says nothing about whether the room was in use.
    occupancy: percentage(counts.occupied, known),
  };
}

export function longestGap(readings: readonly Reading[]): number {
  let current = 0;
  let longest = 0;
  for (const reading of readings) {
    current = reading === 'missing' ? current + 1 : 0;
    longest = Math.max(longest, current);
  }
  return longest;
}

/** Count distinct outages, rather than individual missing intervals. */
export function countGaps(readings: readonly Reading[]): number {
  let gaps = 0;
  let inGap = false;
  for (const reading of readings) {
    if (reading === 'missing' && !inGap) gaps++;
    inGap = reading === 'missing';
  }
  return gaps;
}

export function cycle(value: Reading): Reading {
  const next: Record<Reading, Reading> = {
    occupied: 'empty', empty: 'missing', missing: 'occupied',
  };
  return next[value];
}
