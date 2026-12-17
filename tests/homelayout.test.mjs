import test from 'node:test';
import assert from 'node:assert/strict';
import { BANNER_PARTS, DAYPARTS, HOME_ROWS, PICK_ROW_IDS, bannerShows, daypartFor, daypartOrder, homeLayout, homeRowOrder, isStandard, layoutData, moveRow, moveRowTo, setBanner, setRow } from '../src/homelayout.js';

test('the Matchday row leads through the match, then drops below Trending and disappears at midnight', () => {
  const ids = ['continue', 'recent', 'teams', 'fresh', 'onnow', 'ten', 'netflix', 'trending', ...PICK_ROW_IDS, 'trailers'];
  assert.deepEqual(homeRowOrder(ids, { phase: 'early', matchday: true }), ['matchday', ...ids]);
  assert.deepEqual(homeRowOrder(ids, { phase: 'buildup', hold: true, matchday: true }), ['matchday', ...ids]);
  assert.deepEqual(homeRowOrder(ids, { phase: 'fulltime', hold: true, matchday: true }), ['matchday', ...ids]);
  assert.deepEqual(homeRowOrder(ids, { phase: 'fulltime', hold: false, matchday: true }), [
    'continue', 'recent', 'teams', 'fresh', 'onnow', 'ten', 'netflix', 'trending', 'matchday', ...PICK_ROW_IDS, 'trailers',
  ]);
  assert.deepEqual(homeRowOrder(ids.filter((id) => id !== 'trending'), { phase: 'fulltime', matchday: true }), [
    'continue', 'recent', 'teams', 'fresh', 'onnow', 'ten', 'netflix', ...PICK_ROW_IDS, 'trailers', 'matchday',
  ]);
  assert.deepEqual(homeRowOrder(ids, { phase: 'off', matchday: false }), ids);
});

test('the standard layout: every row in order and on; Ten, Top 10 and Trending off in the banner', () => {
  const layout = homeLayout(null);
  assert.deepEqual(layout.rows.map((row) => row.id), HOME_ROWS.map((row) => row.id));
  assert.ok(layout.rows.every((row) => row.on));
  assert.equal(layout.banner.teams, true);
  assert.equal(layout.banner.ten, false);
  assert.equal(layout.banner.netflix, false);
  assert.equal(layout.banner[PICK_ROW_IDS[0]], false);
  assert.ok(isStandard(layout));
});

test('a saved layout: its order, The Ten after On now, unknown and repeated ids dropped', () => {
  const layout = homeLayout({ order: ['trending', 'gone', 'continue', 'trending'], hidden: ['onnow', 'gone'], banner: { netflix: true, teams: 'yes' } });
  assert.deepEqual(layout.rows.map((row) => row.id), ['trending', ...PICK_ROW_IDS, 'continue', 'newmusic', 'newvideos', 'recent', 'teams', 'fresh', 'onnow', 'ten', 'netflix', 'popular', 'trailers', 'favuploads', 'youtube', 'shortvideos', 'charts']);
  assert.equal(layout.rows.find((row) => row.id === 'onnow').on, false);
  assert.equal(layout.banner.netflix, true);
  assert.equal(layout.banner.teams, true);
  assert.deepEqual(layoutData(layout).hidden, ['onnow']);
  assert.deepEqual(homeLayout('nonsense').rows.length, HOME_ROWS.length);
});

test('the YouTube rows stay together, with Shorts & TikTok after Trending and above Charts', () => {
  const rows = homeLayout(null).rows.map((row) => row.id);
  assert.equal(rows[rows.indexOf('trailers') + 1], 'favuploads');
  assert.equal(rows[rows.indexOf('favuploads') + 1], 'youtube');
  assert.equal(rows[rows.indexOf('youtube') + 1], 'shortvideos');
  assert.equal(rows[rows.indexOf('shortvideos') + 1], 'charts');
  const oldIds = homeLayout({ order: ['youtube', 'continue'] }).rows.map((row) => row.id);
  assert.equal(oldIds[oldIds.indexOf('youtube') + 1], 'shortvideos');
  assert.equal(oldIds.at(-1), 'charts');
  assert.ok(BANNER_PARTS.some((part) => part.id === 'youtube'));
  assert.equal(homeLayout(null).banner.youtube, false);
  let on = setBanner(homeLayout(null), 'youtube', true);
  assert.equal(bannerShows(on, 'youtube'), true);
  on = setRow(on, 'youtube', false);
  assert.equal(bannerShows(on, 'youtube'), false);
});

test('the IMDb and RT rows are banner options, off by default and tied to their row', () => {
  const layout = homeLayout(null);
  for (const id of PICK_ROW_IDS) {
    assert.ok(BANNER_PARTS.some((part) => part.id === id), id);
    assert.equal(layout.banner[id], false, id);
    let on = setBanner(layout, id, true);
    assert.equal(bannerShows(on, id), true, id);
    on = setRow(on, id, false);
    assert.equal(bannerShows(on, id), false, id);
  }
});

test('every edition can cycle the new rows after Trending in Canada', () => {
  for (const part of DAYPARTS) {
    const after = part.hero.indexOf('trending') + 1;
    assert.deepEqual(part.hero.slice(after, after + PICK_ROW_IDS.length), PICK_ROW_IDS, part.id);
  }
});

test('moving, hiding and the banner', () => {
  let layout = homeLayout(null);
  layout = moveRow(layout, 'trending', -1);
  assert.deepEqual(layout.rows.slice(7, 11).map((row) => row.id), ['ten', 'netflix', 'trending', 'popular']);
  assert.equal(moveRow(layout, 'continue', -1), layout);
  assert.equal(moveRow(layout, 'charts', 1), layout);
  layout = setRow(layout, 'continue', false);
  assert.equal(bannerShows(layout, 'continue'), false);
  assert.equal(bannerShows(layout, 'teams'), true);
  layout = setBanner(setRow(layout, 'continue', true), 'teams', false);
  assert.equal(bannerShows(layout, 'teams'), false);
  assert.equal(isStandard(layout), false);
});

test('dayparts cover the whole local day and change at 5, 11, 17 and 23', () => {
  const at = (hour, minute = 0) => new Date(2026, 10, 24, hour, minute);
  assert.equal(daypartFor(at(4, 59)).id, 'late');
  assert.equal(daypartFor(at(5)).id, 'morning');
  assert.equal(daypartFor(at(10, 59)).id, 'morning');
  assert.equal(daypartFor(at(11)).id, 'afternoon');
  assert.equal(daypartFor(at(16, 59)).id, 'afternoon');
  assert.equal(daypartFor(at(17)).id, 'prime');
  assert.equal(daypartFor(at(22, 59)).id, 'prime');
  assert.equal(daypartFor(at(23)).id, 'late');
  assert.equal(daypartFor(at(0)).id, 'late');
  assert.deepEqual(DAYPARTS.map((part) => part.id), ['morning', 'afternoon', 'prime', 'late']);
});

test('a daypart orders only the rows that are switched on', () => {
  const layout = homeLayout({ order: ['ten', 'continue'], hidden: ['teams'] });
  const visible = layout.rows.filter((row) => row.on);
  const prime = daypartFor(new Date(2026, 10, 24, 20));
  assert.deepEqual(daypartOrder(prime, visible).map((row) => row.id), ['onnow', 'ten', 'netflix', 'popular', 'trending', ...PICK_ROW_IDS, 'trailers', 'favuploads', 'youtube', 'shortvideos', 'fresh', 'continue', 'newmusic', 'newvideos', 'recent', 'charts']);
  const all = homeLayout(null).rows.filter((row) => row.on);
  assert.deepEqual(daypartOrder(prime, all).map((row) => row.id), ['teams', 'onnow', 'ten', 'netflix', 'popular', 'trending', ...PICK_ROW_IDS, 'trailers', 'favuploads', 'youtube', 'shortvideos', 'fresh', 'continue', 'newmusic', 'newvideos', 'recent', 'charts']);
  assert.deepEqual(daypartOrder(daypartFor(new Date(2026, 10, 24, 8)), all).map((row) => row.id), ['continue', 'newmusic', 'newvideos', 'teams', 'fresh', 'onnow', 'ten', 'netflix', 'popular', 'trending', ...PICK_ROW_IDS, 'trailers', 'favuploads', 'youtube', 'shortvideos', 'recent', 'charts']);
});

test('New from your artists sits under Continue watching, also in older saved layouts', () => {
  assert.equal(homeLayout(null).rows[1].id, 'newmusic');
  const old = homeLayout({ order: ['teams', 'continue', 'ten'] });
  assert.deepEqual(old.rows.slice(0, 3).map((row) => row.id), ['teams', 'continue', 'newmusic']);
  for (const part of DAYPARTS) assert.equal(part.rows[part.rows.indexOf('continue') + 1], 'newmusic', part.id);
});

test('Popular on Netflix sits after Top 10 on Netflix in standard and older saved layouts', () => {
  const rows = homeLayout(null).rows.map((row) => row.id);
  assert.equal(rows[rows.indexOf('netflix') + 1], 'popular');
  assert.equal(rows[rows.indexOf('popular') + 1], 'trending');
  const old = homeLayout({ order: ['continue', 'netflix', 'trending'] }).rows.map((row) => row.id);
  assert.equal(old[old.indexOf('netflix') + 1], 'popular');
  for (const part of DAYPARTS) assert.equal(part.rows[part.rows.indexOf('netflix') + 1], 'popular', part.id);
});

test('Charts is a row like the others: last by default, movable and hideable (owner, Nov 29)', () => {
  const standard = homeLayout(null);
  assert.equal(standard.rows.at(-1).id, 'charts');
  assert.equal(homeLayout({ order: ['youtube', 'continue'] }).rows.at(-1).id, 'charts', 'older saved layouts get it last');
  const moved = moveRow(standard, 'charts', -1);
  assert.deepEqual(moved.rows.slice(-2).map((row) => row.id), ['charts', 'shortvideos']);
  assert.deepEqual(layoutData(setRow(standard, 'charts', false)).hidden, ['charts']);
});

test('Home order syncs: the later change wins, an edition keeps your own order', async () => {
  const store = new Map();
  globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
  const { saveHomeLayout, savedHomeLayout, takeSyncedHomeLayout, hasOwnOrder } = await import('../src/homelayout.js');
  const { itemsOf, listsOf } = await import('../src/sync.js');
  assert.equal(savedHomeLayout(), null);
  assert.equal(hasOwnOrder(), false);
  assert.equal('home' in itemsOf({ favorites: [], layouts: [], homeLayout: savedHomeLayout() }), false);
  const laptop = moveRow(homeLayout(null), 'trailers', -1);
  saveHomeLayout(laptop, 2000);
  assert.ok(hasOwnOrder());
  const sent = itemsOf({ favorites: [], layouts: [], homeLayout: savedHomeLayout() }).home;
  assert.equal(sent.savedAt, 2000);
  const got = listsOf({ home: { t: 1, v: sent } }, { favorites: [], layouts: [] }).homeLayout;
  assert.deepEqual(got.order, layoutData(laptop).order);
  // An older change from another device doesn't undo a newer one here; a newer one replaces it.
  assert.equal(takeSyncedHomeLayout({ ...layoutData(homeLayout(null)), savedAt: 1000 }), false);
  assert.equal(takeSyncedHomeLayout({ ...layoutData(homeLayout(null)), savedAt: 3000 }), true);
  assert.equal(hasOwnOrder(), false);
  delete globalThis.localStorage;
});


test('moveRowTo drags a row to any position, clamped, on a copy', () => {
  const layout = homeLayout(null);
  const ids = layout.rows.map((row) => row.id);
  const before = JSON.stringify(layout);
  const down = moveRowTo(layout, ids[0], 4);
  assert.equal(down.rows[4].id, ids[0]);
  assert.deepEqual(down.rows.slice(0, 4).map((row) => row.id), ids.slice(1, 5));
  assert.equal(down.rows.length, layout.rows.length);
  const up = moveRowTo(layout, ids[10], 1);
  assert.equal(up.rows[1].id, ids[10]);
  assert.equal(up.rows[2].id, ids[1]);
  assert.deepEqual(moveRowTo(layout, ids[3], -50).rows[0].id, ids[3]);
  assert.deepEqual(moveRowTo(layout, ids[3], 999).rows.at(-1).id, ids[3]);
  assert.equal(moveRowTo(layout, ids[3], 3), layout, 'dropping where it already is changes nothing');
  assert.equal(moveRowTo(layout, 'missing', 2), layout);
  assert.equal(JSON.stringify(layout), before, 'the original layout is untouched');
  // Hidden rows drag like any other and keep their switch state.
  const hidden = setRow(layout, ids[2], false);
  const moved = moveRowTo(hidden, ids[2], 0);
  assert.equal(moved.rows[0].id, ids[2]);
  assert.equal(moved.rows[0].on, false);
});
