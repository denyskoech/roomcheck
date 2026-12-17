// No browser dependencies. The clock and demo reservation are explicit inputs.
export const MAX_AGE = 5;
export const durations = [15, 30, 45, 60];

export function time(minutes) {
  const pad = n => String(n).padStart(2, '0');
  return pad(Math.floor(minutes / 60)) + ':' + pad(minutes % 60);
}

// Both meetings may use the same boundary. A 10:30 finish allows a 10:30 start.
export function overlaps([start, end], [otherStart, otherEnd]) {
  return start < otherEnd && otherStart < end;
}

export function inspectRoom(room, now, endOfFeed, reservation = null) {
  const unknown = reason => ({ state: 'unknown', reason });
  const busy = reason => ({ state: 'busy', reason });
  if (reservation?.id === room.id && reservation.start <= now && now < reservation.end)
    return busy('Your booking ends at ' + time(reservation.end) + '.');
  if (room.online !== true) return unknown('Sensor offline. The last reading may be out of date.');
  if (!Number.isInteger(room.lastSeen) || room.lastSeen > now)
    return unknown('No reliable reading time.');
  if (now - room.lastSeen > MAX_AGE)
    return unknown('Last reading at ' + time(room.lastSeen) + ', more than 5 minutes ago.');
  if (room.occupied === true) return busy('The sensor detects someone inside.');
  if (room.occupied !== false) return unknown('Missing occupancy reading.');
  const valid = slot => Array.isArray(slot) && slot.length === 2 &&
    slot.every(Number.isInteger) && slot[0] < slot[1];
  if (!Array.isArray(room.bookings) || !room.bookings.every(valid))
    return unknown('Calendar unavailable.');
  let until = endOfFeed;
  for (const [start, end] of room.bookings) {
    if (start <= now && now < end) return busy('Booked until ' + time(end) + '.');
    if (start > now) until = Math.min(until, start);
  }
  return { state: 'free', until, reason: 'Free until ' + time(until) };
}

export function checkFit(room, status, request, now) {
  const { people, minutes, screen, camera } = request;
  if (!Number.isInteger(people) || people < 1 || !durations.includes(minutes))
    return 'Choose a valid group size and duration.';
  if (status.state !== 'free') return status.reason;
  if (!Number.isInteger(room.seats) || room.seats < 1) return 'Seat count unknown.';
  if (room.seats < people) return room.seats === 1 ? 'Only 1 seat.' : 'Only ' + room.seats + ' seats.';
  if (screen && !room.equipment.includes('screen')) return 'No screen.';
  if (camera && !room.equipment.includes('camera')) return 'No camera.';
  if (now + minutes > status.until) return 'Only ' + (status.until - now) + ' minutes free.';
  return null;
}

export function findRooms(rooms, request, now, endOfFeed, reservation = null) {
  const all = rooms.map(room => {
    const status = inspectRoom(room, now, endOfFeed, reservation);
    const reason = checkFit(room, status, request, now);
    return { room, status, reason };
  });
  const matches = all.filter(item => item.reason === null);
  // Fill the smallest room first. Prefer more spare time when capacity ties.
  matches.sort((a, b) => a.room.seats - b.room.seats ||
    b.status.until - a.status.until || a.room.id.localeCompare(b.room.id));
  return { all, matches, best: matches[0] ?? null };
}

export function reserve(id, rooms, request, now, endOfFeed, reservation) {
  if (reservation && overlaps([now, now + request.minutes], [reservation.start, reservation.end]))
    return { error: 'You already have a meeting at this time. Cancel it before booking another room.' };
  const room = rooms.find(candidate => candidate.id === id);
  if (!room) return { error: 'This room is no longer listed.' };
  // Re-evaluate the latest snapshot. Never trust a previous list of matches.
  const reason = checkFit(room, inspectRoom(room, now, endOfFeed), request, now);
  if (reason) return { error: reason };
  return { booking: { id, start: now, end: now + request.minutes, people: request.people } };
}
