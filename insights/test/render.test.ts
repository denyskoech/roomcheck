import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import assert from 'node:assert/strict';
import test from 'node:test';
import { Timeline } from '../src/Timeline.tsx';

test('initial timeline describes the gaps and both denominators', () => {
  const html = renderToStaticMarkup(createElement(Timeline));
  assert.equal(html.match(/type="button"/g)?.length, 11);
  assert.equal(html.match(/Change to /g)?.length, 8);
  assert.match(html, /aria-label="09:45 No data\. Until 10:00\. Change to In use"/);
  assert.match(html, /aria-label="09:00 In use\. Until 09:15\. Change to Empty"/);
  assert.match(html, /aria-label="09:30 Empty\. Until 09:45\. Change to No data"/);
  assert.match(html, /Observed occupancy<\/dt><dd>50%/);
  assert.match(html, /Sensor coverage<\/dt><dd>75% <small class="coverage-count">6 of 8 intervals recorded<\/small><\/dd>/);
  assert.match(html, /45 of the 90 observed minutes/);
});
