import { useId, useState } from 'react';
import { classify, summarise, cycle, longestGap, countGaps, type Reading } from './occupancy.ts';

const scenarios = {
  'Sensor gap': [2, 1, 0, null, null, 0, 3, 0],
  'Quiet morning': [0, 0, 0, 0, 0, 0, 0, 0],
  'Full outage': Array<null>(8).fill(null),
};
type Scenario = keyof typeof scenarios;
export function matchingScenario(values: readonly Reading[]): Scenario | undefined {
  return (Object.keys(scenarios) as Scenario[]).find(name => {
    const samples = scenarios[name];
    return samples.length === values.length && samples.every((count, i) => classify(count) === values[i]);
  });
}
const labels: Record<Reading, string> = { occupied: 'In use', empty: 'Empty', missing: 'No data' };
const intervalMinutes = 15;
function clock(slot: number) {
  const minutes = 540 + slot * intervalMinutes;
  return String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');
}
function percent(value: number | null) {
  return value == null ? 'Unknown' : value + '%';
}

export function Timeline() {
  const instructionsId = useId();
  const [values, setValues] = useState(() => scenarios['Sensor gap'].map(classify));
  const activeScenario = matchingScenario(values);
  const stats = summarise(values);
  const known = stats.occupied + stats.empty;
  function change(index: number) {
    setValues(before => before.map((value, i) => i === index ? cycle(value) : value));
  }
  return <section className="signal" aria-label="Interactive occupancy timeline">
    <div className="presets" role="group" aria-label="Load an example">
      {(Object.keys(scenarios) as Scenario[]).map(name =>
        <button type="button" key={name} aria-pressed={name === activeScenario}
          onClick={() => setValues(scenarios[name].map(classify))}>{name}</button>
      )}
    </div>
    <p id={instructionsId}>Select any {intervalMinutes}-minute interval to change its reading.</p>
    <div className="slots" role="group" aria-label="Sensor readings" aria-describedby={instructionsId}>
      {values.map((reading, i) => {
        const start = clock(i);
        const end = clock(i + 1);
        return (
          <button type="button" key={i} className={reading} onClick={() => change(i)}
            aria-label={`${start}–${end} ${labels[reading]}. Change to ${labels[cycle(reading)]}`}>
            <span>{start}–<wbr />{end}</span><strong>{labels[reading]}</strong>
          </button>
        );
      })}
    </div>
    <div role="status" aria-atomic="true">
      <p>Current readings: {activeScenario ?? 'Custom readings'}</p>
      <dl>
        <div><dt>Observed occupancy</dt><dd>{percent(stats.occupancy)}</dd></div>
        <div>
          <dt>Sensor coverage</dt>
          <dd>
            {percent(stats.coverage)}{' '}
            <small className="coverage-count">{known} of {values.length} intervals recorded</small>
          </dd>
        </div>
      </dl>
      <p>{known === 0 ? 'No readings arrived. We cannot tell whether the room was used.' :
        'The room was in use for ' + stats.occupied * intervalMinutes + ' of the ' + known * intervalMinutes + ' observed minutes.'}
        {known > 0 && stats.missing > 0 && ' The remaining ' + stats.missing * intervalMinutes + ' minutes are unknown.'}
        {stats.missing > 0 && ` Sensor gaps: ${countGaps(values)}. Longest gap: ${longestGap(values) * intervalMinutes} minutes.`}</p>
    </div>
  </section>;
}
