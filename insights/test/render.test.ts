import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import assert from 'node:assert/strict';
import test from 'node:test';
import { Timeline } from '../src/Timeline.tsx';

test('the sensor readings group references the visible instructions', () => {
  const html = renderToStaticMarkup(createElement(Timeline));
  const instructions = html.match(/<p id="([^"]+)">Select any 15-minute interval to change its reading\.<\/p>/);
  assert.ok(instructions);
  assert.ok(html.includes(`role="group" aria-label="Sensor readings" aria-describedby="${instructions[1]}"`));
});

test('initial timeline describes the gaps and both denominators', () => {
  const html = renderToStaticMarkup(createElement(Timeline));
  assert.equal(html.match(/type="button"/g)?.length, 11);
  assert.equal(html.match(/Change to /g)?.length, 8);
  assert.match(html, /aria-label="09:45–10:00 No data\. Change to In use"><span>09:45–<wbr\/>10:00<\/span><strong>No data<\/strong>/);
  assert.match(html, /aria-label="09:00–09:15 In use\. Change to Empty"/);
  assert.match(html, /aria-label="09:30–09:45 Empty\. Change to No data"/);
  assert.match(html, /<span>10:45–<wbr\/>11:00<\/span>/);
  assert.match(html, /Observed occupancy<\/dt><dd>50%/);
  assert.match(html, /Sensor coverage<\/dt><dd>75% <small class="coverage-count">6 of 8 intervals recorded<\/small><\/dd>/);
  assert.match(html, /45 of the 90 observed minutes/);
  assert.match(html, /Longest gap: 30 minutes\./);
});
