import { durations } from './rules.js';

export const defaults = { people: 4, minutes: 30, screen: false, camera: false, outage: false, show: false };
export const MAX_PEOPLE = 12;

// Only share recognised filter values. A meeting belongs to this tab alone.
export function readScenario(search) {
  const values = new URLSearchParams(search);
  const state = { ...defaults };
  const people = Number(values.get('people'));
  const minutes = Number(values.get('minutes'));
  if (Number.isInteger(people) && people >= 1 && people <= MAX_PEOPLE) state.people = people;
  if (durations.includes(minutes)) state.minutes = minutes;
  for (const flag of ['screen', 'camera', 'outage', 'show']) {
    state[flag] = values.get(flag) === '1';
  }
  return state;
}

export function scenarioQuery(state) {
  const values = new URLSearchParams();
  for (const key of Object.keys(defaults)) {
    if (state[key] !== defaults[key]) values.set(key, state[key] === true ? '1' : String(state[key]));
  }
  return values.toString();
}
