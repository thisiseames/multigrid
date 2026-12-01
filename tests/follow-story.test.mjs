import test from 'node:test';
import assert from 'node:assert/strict';
import { keyWords, inThread, newThread, threadItems, newCount, isClosed, readThreads, writeThreads, threadFor } from '../src/follow-story.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
const DAY = 86400000;

test('names from a sentence-case headline; a capital at the start of a sentence is not a name', () => {
  assert.deepEqual(keyWords({ title: 'Federal judge blocks execution of Fort Hood shooter Nidal Hasan', summary: '' }), ['Fort Hood', 'Nidal Hasan']);
  assert.deepEqual(keyWords({ title: 'Driver pleads guilty in crash that killed Gaudreau brothers' }), ['Gaudreau']);
});

test('a Title Case headline: its subject, and only words the summary also writes with a capital', () => {
  const words = keyWords({ title: 'Pedro Pascal Gets Choked Up Talking About Traumatic Childhood', summary: 'The actor told Lulu Garcia-Navarro about his mother.' });
  assert.deepEqual(words, ['Pedro Pascal', 'Lulu Garcia-Navarro']);
});

test('joining a thread: two names, or the lead name alone', () => {
  const words = ['Fort Hood', 'Nidal Hasan', 'Army'];
  assert.equal(inThread({ title: 'US judge pauses Fort Hood attacker execution' }, words), true);
  assert.equal(inThread({ title: 'Nidal Hasan profile' }, words), false);
  assert.equal(inThread({ title: 'Fort Hood shooter Nidal Hasan execution halted' }, words), true);
  assert.equal(inThread({ title: "Appeal filed in Nidal Hasan's case" }, ['Nidal Hasan', 'Fort Hood']), true);
  assert.equal(inThread({ title: 'Army recruiting up' }, words), false);
});

test('a thread: its articles newest first, new counts, closing after 14 quiet days', () => {
  const now = 100 * DAY;
  const items = [
    { id: 'a', title: 'Raptors and Scottie Barnes talk trade', time: now - 2 * DAY },
    { id: 'b', title: 'Scottie Barnes trade: Raptors listen to offers', time: now - DAY },
    { id: 'c', title: 'Leafs win again', time: now },
    { id: 'd', title: 'Raptors Scottie Barnes rumour from last month', time: now - 30 * DAY },
  ];
  const thread = { ...newThread(items[0], now - 2 * DAY), words: ['Scottie Barnes', 'Raptors'] };
  assert.deepEqual(threadItems(thread, items).map((x) => x.id), ['b', 'a']);
  assert.equal(newCount(thread, items, new Set(['a'])), 1);
  assert.equal(isClosed(thread, items, now), false);
  assert.equal(isClosed(thread, items, now + 15 * DAY), true);
});

test('threads are kept and found by the story that started them', () => {
  const storage = memory();
  writeThreads([newThread({ id: 'x', title: 'A headline that is quite long and keeps going on and on about the same thing for ages' }, 1)], storage);
  const list = readThreads(storage);
  assert.equal(list.length, 1);
  assert.ok(list[0].name.endsWith('…') && list[0].name.length <= 61);
  assert.equal(threadFor('x', list).id, 'x');
});

test('threads travel through sync: follow, edit, unfollow', async () => {
  const { itemsOf, listsOf } = await import('../src/sync.js');
  const base = { favorites: [], layouts: [] };
  const thread = { id: 'x', name: 'Raptors trade', words: ['Raptors', 'Scottie Barnes'], from: 'x', at: 5 };
  const items = itemsOf({ ...base, followStories: [thread] });
  assert.deepEqual(items['fs:x'].words, ['Raptors', 'Scottie Barnes']);
  const doc = Object.fromEntries(Object.entries(items).map(([key, v]) => [key, { t: 1, v }]));
  assert.deepEqual(listsOf(doc, base).followStories, [thread]);
  doc['fs:x'] = { t: 2, v: null };
  assert.deepEqual(listsOf(doc, base).followStories, []);
});
