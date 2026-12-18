import { NOW, END, snapshot } from './office.js';
import { time, findRooms, reserve, MAX_AGE } from './rules.js';
import { runChecks } from './checks.js';
import { icon } from './icons.js';
import { defaults, readScenario, scenarioQuery, MAX_PEOPLE } from './state.js';

const $ = selector => document.querySelector(selector);
const dialog = $('#dialog');
const mapDialog = $('#map-dialog');
const plan = $('#plan');
const labels = { free: 'Free', busy: 'Busy', unknown: 'Unknown' };
let state = readScenario(location.search);
let booking = null;
let activeRoom = null;

document.querySelectorAll('[data-icon]').forEach(node => {
  node.innerHTML = icon(node.dataset.icon);
});

function current() {
  return findRooms(snapshot(state.outage), state, NOW, END, booking);
}

function peopleLabel(count) {
  return count === 1 ? '1 person' : count + ' people';
}

function statusMark(status) {
  return `<span aria-hidden="true" class="mark ${status}"></span>`;
}

function amenities(room) {
  const seats = room.seats === 1 ? '1 seat' : room.seats + ' seats';
  const items = [`<span>${icon('people')}${seats}</span>`];
  if (room.equipment.includes('screen')) items.push(`<span>${icon('screen')}Screen</span>`);
  if (room.equipment.includes('camera')) items.push(`<span>${icon('camera')}Camera</span>`);
  return `<div class="amenities">${items.join('')}</div>`;
}

function recommendation(room) {
  const spare = room.seats - state.people;
  if (spare === 0) return 'An exact fit for ' + peopleLabel(state.people) + '.';
  return 'The smallest match, with ' + spare + (spare === 1 ? ' extra seat.' : ' extra seats.');
}

function renderMap({ all, best }) {
  // Retain the same focus targets as the floor changes.
  for (const { room, status, reason } of all) {
    let button = $('#space-' + room.id);
    if (!button) {
      button = document.createElement('button');
      button.id = 'space-' + room.id;
      button.dataset.room = room.id;
      plan.append(button);
    }
    const selected = best?.room.id === room.id;
    button.className = 'space ' + status.state + (selected ? ' suggested' : '');
    const name = room.name + ', ' + (reason ? labels[status.state] + '. ' + reason : status.reason);
    button.setAttribute('aria-label', name + (selected ? '. Best fit' : ''));
    button.title = name;
    button.innerHTML = `<span>${statusMark(status.state)}${room.name}</span>`;
  }
  $('#legend').innerHTML = Object.entries(labels).map(([key, label]) => {
    const count = all.filter(item => item.status.state === key).length;
    return `<span>${statusMark(key)}${label} ${count}</span>`;
  }).join('');
}

function roomCard({ room, status, reason }, best) {
  const recommended = best?.room.id === room.id;
  const yours = booking?.id === room.id;
  const tag = recommended ? 'Best fit' : yours ? 'Your booking' : '';
  const hint = recommended ? `<p class="why">${recommendation(room)}</p>` : '';
  // Only the fixture and validated, typed fields are used in these templates.
  return `<article class="card panel ${recommended ? 'best' : ''}" data-id="${room.id}">
    <div class="row">
      <div class="card-name"><h3>${room.name}</h3>${tag ? `<span class="tag">${tag}</span>` : ''}</div>
      <span class="status ${status.state}">${statusMark(status.state)}${status.state === 'free' ? status.reason : labels[status.state]}</span>
    </div>
    ${amenities(room)}
    ${reason ? `<p class="exclusion">${reason}</p>` : ''}
    ${hint}
    <button class="card-action ${recommended ? 'primary' : 'outline'}" data-room="${room.id}"
      aria-label="${recommended ? (booking ? 'View room ' + room.name : 'Book ' + room.name + ' · ' + state.minutes + ' min') : (yours ? 'Manage ' : 'Details for ') + room.name}">
      ${recommended ? icon('calendar') + (booking ? 'View room' : 'Book ' + room.name + ' · ' + state.minutes + ' min') : yours ? 'Manage' : 'Details'}
    </button>
  </article>`;
}

function noMatch() {
  if (state.people > 8) return 'The largest room seats 8. Try a smaller group or split the meeting.';
  const suggestions = [
    ['camera', 'Remove the camera requirement.'], ['screen', 'Remove the screen requirement.'],
    ['outage', 'Reconnect Harbor to check its status.']
  ];
  for (const [key, tip] of suggestions) {
    if (state[key] && findRooms(snapshot(key === 'outage' ? false : state.outage),
      { ...state, [key]: false }, NOW, END, booking).best) return tip;
  }
  for (const minutes of [45, 30, 15]) {
    if (state.minutes > minutes && findRooms(snapshot(state.outage), { ...state, minutes }, NOW, END, booking).best)
      return 'Try a ' + minutes + '-minute meeting.';
  }
  return 'Try changing your group size or equipment.';
}

function render() {
  const result = current();
  const { all, matches, best } = result;
  const count = matches.length;
  $('#people').value = state.people;
  $('#less').disabled = state.people === 1;
  $('#more').disabled = state.people === MAX_PEOPLE;
  $('#show').checked = state.show;
  $('#outage').setAttribute('aria-checked', String(state.outage));
  $('#sim-description').textContent = state.outage
    ? 'Harbor is offline. Its last empty reading is no longer trusted.'
    : 'Disconnect Harbor to see how an offline reading affects room suggestions.';
  $('#signal').innerHTML = icon(state.outage ? 'offline' : 'wifi');
  $('#signal').classList.toggle('disconnected', state.outage);
  for (const key of ['screen', 'camera']) $('#' + key).setAttribute('aria-pressed', String(state[key]));
  document.querySelectorAll('#times input').forEach(input => { input.checked = Number(input.value) === state.minutes; });
  $('#reserved').hidden = !booking;
  $('#book-count').hidden = !booking;
  if (booking) $('#confirmation').textContent = 'Demo booking · ' + all.find(item => item.room.id === booking.id).room.name +
    ' · ' + time(booking.start) + '–' + time(booking.end);
  renderMap(result);
  const title = count + (count === 1 ? ' match' : ' matches');
  $('#match-title').textContent = state.show ? 'All rooms · ' + title : title;
  const summary = best ? 'Best fit is ' + best.room.name + '.' : noMatch();
  $('#announce').textContent = title + '. ' + summary + (state.outage ? ' Harbor sensor offline.' : '');
  const mapMatch = $('#map-match');
  if (mapMatch) mapMatch.textContent = best ? 'Best fit · ' + best.room.name : 'No matches';
  const list = state.show ? [...matches, ...all.filter(item => item.reason)] : matches;
  const empty = count > 0 ? '' : `<div class="empty panel">${icon('layers')}<h3>No rooms fit</h3>
    <p>${noMatch()}</p><button class="outline" id="clear">Reset filters</button></div>`;
  $('#cards').innerHTML = empty + list.map(item => roomCard(item, best)).join('');
}

function update(patch) {
  Object.assign(state, patch);
  const params = scenarioQuery(state);
  history.replaceState(null, '', location.pathname + (params ? '?' + params : ''));
  render();
}

function openDialog(title, body) {
  $('#modal-title').textContent = title;
  $('#body').innerHTML = body;
  if (!dialog.open) dialog.showModal();
  else $('#close').focus();
}

function calendarLine(room) {
  const ranges = room.bookings.map(([start, end]) => [start, end, 'Reserved']);
  if (booking?.id === room.id) ranges.push([booking.start, booking.end, 'Yours']);
  ranges.sort((a, b) => a[0] - b[0]);
  const segments = ranges.map(([start, end, label]) => {
    const from = Math.max(start, NOW);
    const to = Math.min(end, END);
    if (from >= to) return '';
    const x = 100 * (from - NOW) / (END - NOW);
    const width = 100 * (to - from) / (END - NOW);
    return `<span class="${label === 'Yours' ? 'mine' : 'taken'}" style="left:${x}%;width:${width}%"></span>`;
  }).join('');
  const summary = ranges.map(([a, b, label]) => label + ' ' + time(a) + '–' + time(b)).join(' · ');
  return `<section class="schedule"><h3>Calendar</h3><div aria-hidden="true" class="track">${segments}</div>
    <div class="ticks" aria-hidden="true"><span>10:00</span><span>10:30</span><span>11:00</span><span>11:30</span><span>12:00</span></div>
    <p>${summary || 'No reservations between 10:00 and 12:00.'}</p></section>`;
}

function roomDetails(id) {
  const result = current();
  const { room, status, reason } = result.all.find(item => item.room.id === id);
  const yours = booking?.id === id;
  const description = reason || (result.best?.room.id === id ? recommendation(room) : 'Meets all your requirements.');
  const sensor = room.online ? (room.occupied ? 'Occupied' : 'Empty') + ' at ' + time(room.lastSeen) : 'Offline since the last reading at ' + time(room.lastSeen);
  const device = `<div class="reading">${icon(room.online ? 'wifi' : 'offline')} Sensor · ${sensor}</div>`;
  const title = yours ? 'Your booking · ' + room.name : room.name;
  let action;
  if (yours) action = '<button class="outline cancel" id="cancel">Cancel booking</button>';
  else if (booking) action = '<p>You already have a booking at this time.</p><button class="outline" id="my-place">View my booking</button>';
  else if (reason) action = '<button class="outline" id="return">Back to floor plan</button>';
  else action = `<button class="primary" id="confirm">Confirm demo booking</button>`;
  const minutes = yours ? booking.end - booking.start : state.minutes;
  const people = yours ? booking.people : state.people;
  activeRoom = id;
  openDialog(title, `<div class="detail">
    <span class="status ${status.state}">${statusMark(status.state)}${status.state === 'free' ? status.reason : labels[status.state]}</span>
    ${amenities(room)}<p class="reason">${description}</p>${device}
    ${calendarLine(room)}
    <div class="request">${icon('calendar')}${peopleLabel(people)} · 10:00–${time(NOW + minutes)} · ${minutes} min</div>
    <p class="fine">This demo uses fictional data. Reloading clears your booking.</p>
    <p role="alert" id="problem" hidden></p>${action}
  </div>`);
}

function myBooking() {
  if (booking) roomDetails(booking.id);
  else openDialog('My booking', '<p>You have no demo booking yet. Choose an available room on the floor plan or in the results.</p><button class="primary" id="return">Find a room</button>');
}

function confirmBooking() {
  const result = reserve(activeRoom, snapshot(state.outage), state, NOW, END, booking);
  if (result.error) {
    $('#problem').textContent = result.error;
    $('#problem').hidden = false;
    return;
  }
  booking = result.booking;
  dialog.close();
  render();
  $('#manage').focus();
}

function showChecks() {
  const results = runChecks();
  const passed = results.filter(result => result.passed).length;
  openDialog(passed + ' of ' + results.length + ' checks passed', `<p>These checks run the same room selection functions as the floor plan, with isolated example data.</p>
    <ul class="checks">${results.map(result => `<li><strong class="${result.passed ? 'pass' : 'fail'}">${result.passed ? 'Pass' : 'Fail'}</strong>${result.name}</li>`).join('')}</ul>
    <button class="outline" id="guide">Back to how it works</button>`);
  dialog.scrollTop = 0;
}

function showHelp() {
  openDialog('How it works', `<div class="guide">
    <p>The clock is fixed at 10:00 in a fictional office. The floor plan shows current availability. The list also checks your group size, equipment and the whole meeting time.</p>
    <h3>Try the boundary</h3>
    <p>With four people and 30 minutes, Harbor is an exact fit. Another booking starts at 10:30. Change the duration to 45 minutes and Cloud takes its place.</p>
    <h3>Test a sensor failure</h3>
    <p>Switch on the outage. Harbor still has an empty reading, but we can’t trust it. Offline, missing and readings older than ${MAX_AGE} minutes count as unknown.</p>
    <h3>How rooms are ranked</h3>
    <p>The smallest suitable room wins. For equal capacities, the room with the most time free wins. A final ID comparison keeps ties stable.</p>
    <p class="fine">Bookings stay in this tab until reload. Copied links include the filters and outage setting only.</p>
    <button class="primary" id="try">Try the outage for four</button>
    <button class="outline" id="checks">Run the room finder tests</button></div>`);
}

async function share() {
  const url = new URL(location.pathname, location.href);
  url.search = scenarioQuery(state);
  try {
    await navigator.clipboard.writeText(url.href);
    $('#share').innerHTML = icon('check') + 'Link copied';
    setTimeout(() => { $('#share').innerHTML = icon('link') + 'Copy scenario'; }, 2200);
  } catch {
    openDialog('Copy scenario', '<p>Copy this link to share your filters and sensor setting. Your booking stays private.</p><input aria-label="Scenario link" id="url" readonly>');
    $('#url').value = url.href;
    $('#url').select();
  }
}

$('#less').onclick = () => update({ people: Math.max(1, state.people - 1) });
$('#more').onclick = () => update({ people: Math.min(MAX_PEOPLE, state.people + 1) });
$('#times').onchange = e => update({ minutes: Number(e.target.value) });
for (const key of ['screen', 'camera', 'outage', 'show']) {
  $('#' + key).onclick = () => update({ [key]: !state[key] });
}
$('#reset').onclick = () => update(defaults);
$('#share').onclick = share;
$('#info').onclick = showHelp;
$('#close').onclick = () => dialog.close();
$('#manage').onclick = $('#booking').onclick = myBooking;
$('#expand').onclick = () => { $('#expanded').append(plan); mapDialog.showModal(); };
$('#collapse').onclick = () => mapDialog.close();
mapDialog.onclose = () => $('#map-home').append(plan);

function selectRoom(event) {
  const button = event.target.closest('button');
  if (button?.id === 'clear') {
    update(defaults);
    $('#reset').focus();
  } else if (button?.dataset.room) roomDetails(button.dataset.room);
}
plan.onclick = $('#cards').onclick = selectRoom;
$('#body').onclick = event => {
  const id = event.target.closest('button')?.id;
  if (id === 'return') dialog.close();
  if (id === 'checks') showChecks();
  if (id === 'guide') showHelp();
  if (id === 'confirm') {
    if (mapDialog.open) mapDialog.close();
    confirmBooking();
  }
  if (id === 'my-place') myBooking();
  if (id === 'cancel') {
    booking = null;
    dialog.close();
    if (mapDialog.open) mapDialog.close();
    render();
    $('#booking').focus();
    $('#announce').textContent = 'Booking cancelled. ' + $('#announce').textContent;
  }
  if (id === 'try') {
    dialog.close();
    update({ ...defaults, outage: true });
    $('#outage').focus();
  }
};

render();
