import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import assert from 'node:assert/strict';
import test from 'node:test';
import { Timeline } from '../src/Timeline.tsx';

test('initial timeline describes the gaps and both denominators', () => {
  const html = renderToStaticMarkup(createElement(Timeline));
  assert.equal(html.match(/type="button"/g)?.length, 11);
  assert.equal(html.match(/Change to /g)?.length, 8);
  assert.match(html, /09:45 to 10:00, No data/);
  assert.match(html, /Observed occupancy<\/dt><dd>50%/);
  assert.match(html, /Sensor coverage<\/dt><dd>75%/);
  assert.match(html, /45 of the 90 observed minutes/);
});
