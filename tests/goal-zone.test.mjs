import test from 'node:test';
import assert from 'node:assert/strict';
import { GOAL_HOLD_MS, goalDetail, goalLine, liveSoccerGoalEvents, newGoalEvents } from '../src/goal-zone.js';

const game = (id, moments, extra = {}) => ({
  id,
  sport: 'soccer/all',
  state: 'in',
  home: { name: 'Manchester City', abbr: 'MNC', score: '1' },
  away: { name: 'Barcelona', abbr: 'BAR', score: '0' },
  moments,
  ...extra,
});

const goal = (minute, player, home = true) => ({ kind: 'goal', minute, player, note: '', home });

test('only live soccer goals become Goal Zone events', () => {
  const events = liveSoccerGoalEvents([
    game('a', [goal("63'", 'Haaland'), { kind: 'yellow', minute: "20'", player: 'X', home: true }]),
    game('b', [goal("10'", 'Jovic')], { state: 'post' }),
    game('c', [goal("5'", 'Ito')], { sport: 'basketball/nba' }),
    game('d', [goal('11', 'No minute')], { state: 'pre' }),
  ]);
  assert.deepEqual(events.map((item) => [item.game.id, item.moment.player]), [['a', 'Haaland']]);
});

test('new goals are not repeated and same-minute goals both count', () => {
  const games = [game('a', [goal("63'", 'Haaland'), goal("63'", 'Foden', false)])];
  const first = liveSoccerGoalEvents(games);
  assert.equal(first.length, 2);
  const seen = new Set([first[0].key]);
  const next = newGoalEvents(games, seen);
  assert.deepEqual(next.map((item) => item.moment.player), ['Foden']);
  assert.deepEqual(newGoalEvents(games, new Set(first.map((item) => item.key))), []);
});

test('the strip and toast read the goal cleanly', () => {
  const [event] = liveSoccerGoalEvents([game('a', [goal("63'", 'Haaland')])]);
  assert.equal(goalLine(event), "GOAL · 63' MNC 1–0 BAR");
  assert.equal(goalLine(event, { full: true }), "GOAL · 63' Manchester City 1–0 Barcelona");
  assert.equal(goalDetail(event), "Haaland · Manchester City 1–0 Barcelona");
  assert.equal(GOAL_HOLD_MS, 35000);
});

test('a goal without a score still reads sensibly', () => {
  const [event] = liveSoccerGoalEvents([game('a', [goal("1'", '')], {
    home: { name: 'A', abbr: 'A', score: '' },
    away: { name: 'B', abbr: 'B', score: '' },
  })]);
  assert.equal(goalLine(event), "GOAL · 1' A  B".replace(/\s+/g, ' ').trim());
  assert.equal(goalDetail(event), 'A  B');
});
