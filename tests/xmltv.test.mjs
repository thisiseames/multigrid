import test from 'node:test';
import assert from 'node:assert/strict';
import { readXmltv, xmltvTime } from '../src/xmltv.js';

const XML = `<?xml version="1.0" encoding="UTF-8"?>
<tv>
  <channel id="CBC"><display-name>CBC News Toronto</display-name><icon src="https://example.com/cbc.png"/></channel>
  <channel id="OTHER"><display-name>Other</display-name></channel>
  <programme channel="CBC" start="20261214040000 +0000" stop="20261214043000 +0000">
    <title>CBC Ontario News</title>
    <desc>A comprehensive look at the day&#39;s top stories &amp; more.</desc>
    <icon src="https://example.com/cbc-news.jpg"/>
  </programme>
  <programme channel="CBC" start="20261214043000 +0000" stop="20261214050000 +0000">
    <title>Toronto Now</title>
  </programme>
  <programme channel="OTHER" start="20261214040000 +0000" stop="20261214050000 +0000">
    <title>Not wanted</title>
  </programme>
  <programme channel="CBC" start="broken" stop="20261214050000 +0000">
    <title>Broken</title>
  </programme>
</tv>`;

test('XMLTV: an offset time becomes Unix seconds', () => {
  assert.equal(xmltvTime('20261214040000 +0000'), Date.UTC(2026, 11, 14, 4, 0, 0) / 1000);
  assert.equal(xmltvTime('20261214060000 -0500'), Date.UTC(2026, 11, 14, 11, 0, 0) / 1000);
  assert.equal(xmltvTime('20261214060000 +0200'), Date.UTC(2026, 11, 14, 4, 0, 0) / 1000);
  assert.ok(Number.isNaN(xmltvTime('not a time')));
});

test('XMLTV: only the asked-for channel comes back, with its logo and rows', () => {
  const data = readXmltv(XML, ['CBC']);
  assert.equal(data.logos.get('CBC'), 'https://example.com/cbc.png');
  assert.equal(data.logos.has('OTHER'), false);
  assert.deepEqual(data.programmes.get('CBC'), [
    { start: Date.UTC(2026, 11, 14, 4, 0, 0) / 1000, end: Date.UTC(2026, 11, 14, 4, 30, 0) / 1000, title: 'CBC Ontario News', about: "A comprehensive look at the day's top stories & more.", icon: 'https://example.com/cbc-news.jpg' },
    { start: Date.UTC(2026, 11, 14, 4, 30, 0) / 1000, end: Date.UTC(2026, 11, 14, 5, 0, 0) / 1000, title: 'Toronto Now', about: '', icon: '' },
  ]);
});

test('XMLTV: no ids means every channel, and a broken programme is skipped', () => {
  const data = readXmltv(XML);
  assert.deepEqual([...data.programmes.keys()].sort(), ['CBC', 'OTHER']);
  assert.equal(data.programmes.get('CBC').length, 2);
  assert.equal(data.programmes.get('OTHER')[0].title, 'Not wanted');
});
