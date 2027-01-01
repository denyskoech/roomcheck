import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import assert from 'node:assert/strict';
import test from 'node:test';
import { matchingScenario, Timeline } from '../src/Timeline.tsx';
import { cycle, type Reading } from '../src/occupancy.ts';

test('preset matching follows the current readings rather than the last selected preset', () => {
  const quiet: Reading[] = Array<Reading>(8).fill('empty');
  assert.equal(matchingScenario(quiet), 'Quiet morning');
  quiet[0] = cycle(quiet[0]!);
  assert.equal(matchingScenario(quiet), undefined);
  quiet[0] = cycle(cycle(quiet[0]!));
  assert.equal(matchingScenario(quiet), 'Quiet morning');
  assert.equal(matchingScenario(Array<Reading>(8).fill('missing')), 'Full outage');
  assert.equal(matchingScenario(['empty']), undefined);
  assert.equal(matchingScenario([...quiet, 'empty']), undefined);
  assert.equal(matchingScenario([]), undefined);
});

test('the matching preset is exposed as pressed without changing its label', () => {
  const html = renderToStaticMarkup(createElement(Timeline));
  assert.match(html, /<button type="button" aria-pressed="true">Sensor gap<\/button>/);
  assert.match(html, /<button type="button" aria-pressed="false">Quiet morning<\/button>/);
  assert.match(html, /<button type="button" aria-pressed="false">Full outage<\/button>/);
  assert.equal(html.match(/aria-pressed="true"/g)?.length, 1);
});

test('the sensor readings group references the visible instructions', () => {
  const html = renderToStaticMarkup(createElement(Timeline));
  const instructions = html.match(/<p id="([^"]+)">Select any 15-minute interval to change its reading\.<\/p>/);
  assert.ok(instructions);
  assert.ok(html.includes(`role="group" aria-label="Sensor readings" aria-describedby="${instructions[1]}"`));
});

test('initial timeline describes the gaps and both denominators', () => {
  const html = renderToStaticMarkup(createElement(Timeline));
  assert.match(html, /Current readings: Sensor gap/);
  assert.equal(html.match(/type="button"/g)?.length, 11);
  assert.equal(html.match(/Change to /g)?.length, 8);
  assert.match(html, /aria-label="09:45–10:00 No data\. Change to In use"><span>09:45–<wbr\/>10:00<\/span><strong>No data<\/strong>/);
  assert.match(html, /aria-label="09:00–09:15 In use\. Change to Empty"/);
  assert.match(html, /aria-label="09:30–09:45 Empty\. Change to No data"/);
  assert.match(html, /<span>10:45–<wbr\/>11:00<\/span>/);
  assert.match(html, /Observed occupancy<\/dt><dd>50%/);
  assert.match(html, /Sensor coverage<\/dt><dd>75% <small class="coverage-count">6 of 8 intervals recorded<\/small><\/dd>/);
  assert.match(html, /45 of the 90 observed minutes/);
  assert.match(html, /Sensor gaps: 1\./);
  assert.match(html, /Longest gap: 30 minutes\./);
});
