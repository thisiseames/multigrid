import test from 'node:test';
import assert from 'node:assert/strict';
import { coverageGroups } from '../src/coverage.js';

const now = Date.parse('2026-11-28T18:00:00Z');
const favorite = (name) => ({ name, input: `https://example.com/${name.toLowerCase().replace(/\s+/g, '-')}` });
const show = (channel, title, start = now - 60000, end = now + 3600000, extra = {}) => ({
  channel,
  name: channel,
  input: favorite(channel).input,
  title,
  start,
  end,
  ...extra,
});
const data = (games = []) => ({ games, guide: [], catalog: [], zlive: [] });

test('Coverage groups a show carried by two channels and drops a single-channel show', () => {
  const favorites = [favorite('SKY SPORTS'), favorite('NBC'), favorite('BBC')];
  const shows = [
    show('SKY SPORTS', 'Election Night'),
    show('NBC', 'Election Night'),
    show('BBC', 'News at Ten'),
  ];
  const groups = coverageGroups({ shows, data: data(), favorites, now });
  assert.equal(groups.length, 1);
  assert.equal(groups[0].label, 'Election Night');
  assert.equal(groups[0].total, 2);
  assert.equal(groups[0].feeds, undefined);
  assert.equal(groups[0].live, true);
  assert.deepEqual(groups[0].room.feeds.map((feed) => feed.name), ['SKY SPORTS', 'NBC']);
});

test('Coverage prefers the game graph over listing titles', () => {
  const favorites = [favorite('SKY SPORTS'), favorite('NBC')];
  const game = {
    key: 'game:1',
    label: 'Manchester United v Brentford',
    teams: ['Manchester United', 'Brentford'],
    starts: now,
    live: true,
    channels: [
      { key: 'skysports', name: 'SKY SPORTS' },
      { key: 'nbc', name: 'NBC' },
    ],
    sources: [],
  };
  const shows = [
    show('SKY SPORTS', 'Live Premier League: Man Utd v Brentford'),
    show('NBC', 'Manchester United vs Brentford'),
  ];
  const groups = coverageGroups({ shows, data: data([game]), favorites, now });
  assert.equal(groups.length, 1);
  assert.equal(groups[0].label, 'Manchester United v Brentford');
  assert.equal(groups[0].kind, 'game');
  assert.equal(groups[0].total, 2);
});

test('Coverage keeps the total but the room holds four feeds', () => {
  const names = ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE'];
  const favorites = names.map(favorite);
  const shows = names.map((name) => show(name, 'The Same Show', now - 60000, now + 3600000, { special: true }));
  const groups = coverageGroups({ shows, data: data(), favorites, now });
  assert.equal(groups.length, 1);
  assert.equal(groups[0].total, 5);
  assert.equal(groups[0].room.feeds.length, 4);
});

test('Coverage drops recurring news, league round-ups and repeated films', () => {
  const favorites = ['BBC ONE', 'BBC NEWS', 'ESPN', 'NBC', 'MTV', 'SHOWTIME'].map(favorite);
  const shows = [
    show('BBC ONE', 'BBC News'),
    show('BBC NEWS', 'BBC News'),
    show('ESPN', 'College Football'),
    show('NBC', 'College Football'),
    show('MTV', 'Rush Hour'),
    show('SHOWTIME', 'Rush Hour'),
  ];
  const groups = coverageGroups({ shows, data: data(), favorites, now });
  assert.equal(groups.length, 0);
});

test('Coverage only looks three hours ahead', () => {
  const favorites = ['ONE', 'TWO'].map(favorite);
  const shows = [
    show('ONE', 'Election Night', now + 4 * 3600000, now + 5 * 3600000),
    show('TWO', 'Election Night', now + 4 * 3600000, now + 5 * 3600000),
  ];
  const groups = coverageGroups({ shows, data: data(), favorites, now });
  assert.equal(groups.length, 0);
});

test('Coverage handles a full three hours without scanning for every show', () => {
  const names = Array.from({ length: 60 }, (_, index) => `CHANNEL ${index}`);
  const favorites = names.map(favorite);
  const shows = [];
  for (const [channel, name] of names.entries()) {
    for (let slot = 0; slot < 30; slot++) {
      const start = now + slot * 6 * 60000;
      shows.push(show(name, `Programme ${channel}-${slot}`, start, start + 6 * 60000));
    }
  }
  const started = Date.now();
  const groups = coverageGroups({ shows, data: data(), favorites, now });
  const took = Date.now() - started;
  assert.equal(groups.length, 0);
  assert.ok(took < 1000, `Coverage took ${took}ms for ${shows.length} shows`);
});
