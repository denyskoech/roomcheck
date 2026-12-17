import { NOW, END, snapshot } from './office.js';
import { inspectRoom, findRooms, reserve, overlaps } from './rules.js';
import { defaults, readScenario, scenarioQuery } from './state.js';

const office = snapshot(false);
const harbor = office.find(room => room.id === 'harbor');
const choose = (patch, list = office) => findRooms(list, { ...defaults, ...patch }, NOW, END).best?.room.id ?? null;
const status = patch => inspectRoom({ ...harbor, ...patch }, NOW, END).state;
const booked = { id: 'harbor', start: 600, end: 630, people: 4 };

// Each row names one behaviour and gives the actual calculation and expected value.
// Both the in-app checks and Node tests use these same examples.
export const cases = [
  ['Four people get Harbor for 30 minutes', () => choose({}), 'harbor'],
  ['The 10:30 booking rules out Harbor for 45 minutes', () => choose({ minutes: 45 }), 'cloud'],
  ['Meetings can share a boundary', () => overlaps([600, 630], [630, 640]), false],
  ['One minute of overlap is a conflict', () => overlaps([600, 631], [630, 640]), true],
  ['A booking that just ended no longer blocks the room', () => status({ bookings: [[570, 600]] }), 'free'],
  ['A booking starting now blocks an empty room', () => status({ bookings: [[600, 640]] }), 'busy'],
  ['An offline sensor cannot confirm an empty room', () => status({ online: false }), 'unknown'],
  ['A reading exactly five minutes old still counts', () => status({ lastSeen: NOW - 5 }), 'free'],
  ['A six-minute-old reading is too old', () => status({ lastSeen: NOW - 6 }), 'unknown'],
  ['A future reading is untrusted', () => status({ lastSeen: NOW + 1 }), 'unknown'],
  ['A missing occupancy signal is unknown', () => status({ occupied: undefined }), 'unknown'],
  ['A missing calendar is unknown', () => status({ bookings: undefined }), 'unknown'],
  ['An invalid calendar interval fails closed', () => status({ bookings: [[650, 625]] }), 'unknown'],
  ['An occupied room stays busy with a clear calendar', () => status({ occupied: true, bookings: [] }), 'busy'],
  ['A room without a seat count cannot be recommended', () => choose({}, [{ ...harbor, seats: null }]), null],
  ['The smallest suitable room wins even in reverse order', () => choose({}, [...office].reverse()), 'harbor'],
  ['Equal-size rooms favour more free time', () => choose({}, [harbor, { ...harbor, id: 'extra', bookings: [] }]), 'extra'],
  ['A solo visitor can use Pine', () => choose({ people: 1 }), 'pine'],
  ['A solo visitor with a screen gets Moss', () => choose({ people: 1, screen: true }), 'moss'],
  ['Nine people get no match', () => choose({ people: 9 }), null],
  ['A fractional group size is rejected', () => choose({ people: 2.5 }), null],
  ['Zero minutes is rejected', () => choose({ minutes: 0 }), null],
  ['The outage moves a group of four to Cloud', () => choose({}, snapshot(true)), 'cloud'],
  ['A camera requirement during the outage selects Forest', () => choose({ camera: true }, snapshot(true)), 'forest'],
  ['A second booking at the same time is blocked', () => Boolean(reserve('cloud', office, defaults, NOW, END, booked).error), true],
  ['Confirmation rechecks the sensor after an outage', () => Boolean(reserve('harbor', snapshot(true), defaults, NOW, END).error), true],
  ['A confirmed booking ends at the expected time', () => reserve('harbor', office, defaults, NOW, END).booking.end, 630],
  ['A bad URL cannot set an invalid duration', () => readScenario('?minutes=-25').minutes, 30],
  ['Copied links exclude bookings', () => scenarioQuery({ ...defaults, booking: booked, outage: true }), 'outage=1']
];

export function runChecks() {
  return cases.map(([name, calculate, expected]) => {
    try {
      return { name, passed: calculate() === expected };
    } catch {
      return { name, passed: false };
    }
  });
}
