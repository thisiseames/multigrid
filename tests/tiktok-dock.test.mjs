import test from 'node:test';
import assert from 'node:assert/strict';
import { isDocked, moveDock, readDock, toggleDock, writeDock } from '../src/tiktok-dock.js';
import { itemsOf, listsOf, merge, stamp } from '../src/sync.js';

const store = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; };

test('star, unstar, order, reorder', () => {
  let dock = [];
  dock = toggleDock(dock, '@skysports');
  dock = toggleDock(dock, 'NBA');
  dock = toggleDock(dock, 'espn');
  assert.deepEqual(dock, ['skysports', 'NBA', 'espn']);
  assert.ok(isDocked(dock, 'nba'));
  dock = toggleDock(dock, 'nba');
  assert.deepEqual(dock, ['skysports', 'espn']);
  assert.deepEqual(moveDock(['a', 'b', 'c'], 2, 0), ['c', 'a', 'b']);
  const s = store();
  assert.deepEqual(writeDock(['a', '@A', 'b'], s), ['a', 'b'], 'once each, case aside');
  assert.deepEqual(readDock(s), ['a', 'b']);
});

test('the dock syncs only with "Sync YouTube and TikTok follows" on', () => {
  const lists = { favorites: [], layouts: [], tiktokDock: ['skysports', 'espn'] };
  assert.deepEqual(itemsOf(lists, { social: true }).tkdock, { list: ['skysports', 'espn'] });
  assert.equal(itemsOf(lists, { social: false }).tkdock, undefined);
  const doc = merge({}, stamp(itemsOf(lists, { social: true }), {}, 1000));
  assert.deepEqual(listsOf(doc, { favorites: [], layouts: [] }, { social: true }).tiktokDock, ['skysports', 'espn']);
  assert.equal(listsOf(doc, { favorites: [], layouts: [] }, { social: false }).tiktokDock, undefined);
});

test('a device that never had a starred list sends none (it once wiped the laptop\'s 10)', async () => {
  const { dockForSync, writeDock } = await import('../src/tiktok-dock.js');
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  assert.equal(dockForSync(storage), null);
  writeDock(['nba'], storage); // brought in by Sync
  assert.deepEqual(dockForSync(storage), ['nba']);
  const fresh = new Map();
  const other = { getItem: (k) => fresh.get(k) ?? null, setItem: (k, v) => fresh.set(k, v) };
  writeDock([], other, { edited: true }); // you unstarred the last one here: that does travel
  assert.deepEqual(dockForSync(other), []);
  const { itemsOf } = await import('../src/sync.js');
  assert.equal('tkdock' in itemsOf({ favorites: [], layouts: [], tiktokDock: dockForSync(storage === null ? null : { getItem: () => null }) }), false);
});
