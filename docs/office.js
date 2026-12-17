// A fixed snapshot keeps a shared scenario reproducible in any time zone.
// All times use minutes after midnight on the same fictional workday.
export const NOW = 10 * 60;
export const END = 12 * 60;

export const rooms = [
  { id: 'harbor', name: 'Harbor', seats: 4, equipment: ['screen', 'camera'],
    lastSeen: 599, online: true, occupied: false, bookings: [[630, 675]] },
  { id: 'lake', name: 'Lake', seats: 6, equipment: ['screen', 'camera'],
    lastSeen: 600, online: true, occupied: true, bookings: [] },
  { id: 'birch', name: 'Birch', seats: 4, equipment: ['screen'],
    lastSeen: 593, online: true, occupied: false, bookings: [] },
  { id: 'pine', name: 'Pine', seats: 1, equipment: [],
    lastSeen: 599, online: true, occupied: false, bookings: [[645, 675]] },
  { id: 'moss', name: 'Moss', seats: 2, equipment: ['screen', 'camera'],
    lastSeen: 600, online: true, occupied: false, bookings: [[660, 690]] },
  { id: 'cloud', name: 'Cloud', seats: 6, equipment: ['screen'],
    lastSeen: 598, online: true, occupied: false, bookings: [[645, 705]] },
  { id: 'ember', name: 'Ember', seats: 4, equipment: ['screen', 'camera'],
    lastSeen: 599, online: true, occupied: false, bookings: [[585, 620], [660, 720]] },
  { id: 'forest', name: 'Forest', seats: 8, equipment: ['screen', 'camera'],
    lastSeen: 600, online: true, occupied: false, bookings: [[675, 720]] },
];

// This simulates losing the connection without changing the last sensor value.
export function snapshot(outage) {
  return rooms.map(room => outage && room.id === 'harbor'
    ? { ...room, online: false }
    : room);
}
