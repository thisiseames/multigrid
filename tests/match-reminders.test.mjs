import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REMINDER_MINUTES, addReminder, dueReminders, hasReminder, icsFilename, icsForMatch, markReminderFired, matchKey, matchTitle, pruneReminders, readReminders, reminderFor, reminderTime, removeReminder } from '../src/match-reminders.js';

const MINUTE = 60000;
const start = new Date(2026, 11, 20, 15, 0).getTime(); // Sun Dec 20 2026, 3pm local
const match = {
  id: '401234', start, league: 'Premier League', sport: 'soccer/all', state: 'pre', venue: 'Old Trafford',
  home: { name: 'Arsenal', abbr: 'ARS' }, away: { name: 'Man Utd', abbr: 'MUN' }, tv: ['Peacock Premium', 'Sky Sports'],
};

test('a fixture gets a stable key and a readable title', () => {
  assert.equal(matchKey(match), 'm:401234');
  assert.equal(matchKey({ id: '', start, home: { name: 'Arsenal' }, away: { name: 'Man Utd' } }), `t:${start}:ArsenalvMan Utd`);
  assert.equal(matchTitle(match), 'Arsenal v Man Utd');
  assert.equal(matchTitle({ home: 'Arsenal', away: 'Man Utd' }), 'Arsenal v Man Utd');
  assert.equal(matchTitle({}), 'Home v Away');
});

test('adding, toggling and removing reminders creates new maps', () => {
  const now = 1000;
  const empty = {};
  const added = addReminder(empty, match, now);
  assert.deepEqual(empty, {}, 'the original is untouched');
  assert.equal(hasReminder(added, match), true);
  const reminder = added['m:401234'];
  assert.equal(reminder.key, 'm:401234');
  assert.equal(reminder.home, 'Arsenal');
  assert.equal(reminder.away, 'Man Utd');
  assert.equal(reminder.start, start);
  assert.equal(reminder.minutes, REMINDER_MINUTES);
  assert.equal(reminder.firedAt, 0);
  assert.deepEqual(reminder.tv, ['Peacock Premium', 'Sky Sports']);
  assert.equal(reminderTime(reminder), start - 15 * MINUTE);
  assert.equal(hasReminder(added, { ...match, id: 'other' }), false);
  const removed = removeReminder(added, match);
  assert.deepEqual(removed, {});
  assert.equal(hasReminder(added, match), true, 'removal does not change the old map');
  assert.equal(reminderFor({ ...match, start: Number.NaN }, now), null);
  assert.equal(reminderFor({ ...match, home: { name: '' } }, now), null);
  assert.equal(addReminder({}, { ...match, start: 0 }, now)['m:401234'], undefined);
});

test('stored reminders are made safe and malformed entries are dropped', () => {
  const out = readReminders({
    good: { key: 'm:1', start, home: 'Arsenal', away: 'Man Utd', tv: ['TV', '', 3], minutes: 0, firedAt: 'x' },
    noStart: { home: 'A', away: 'B' },
    noTeams: { start, home: 'A' },
    junk: null,
  });
  assert.deepEqual(Object.keys(out), ['m:1']);
  assert.equal(out['m:1'].minutes, REMINDER_MINUTES);
  assert.deepEqual(out['m:1'].tv, ['TV', '3']);
  assert.equal(out['m:1'].firedAt, 0);
  assert.deepEqual(readReminders(null), {});
  assert.deepEqual(readReminders([]), {});
});

test('reminders come due 15 minutes before kickoff, once, and not after kickoff', () => {
  const now = start - 60 * MINUTE;
  const reminders = addReminder({}, match, now);
  assert.deepEqual(dueReminders(reminders, start - 16 * MINUTE), []);
  assert.equal(dueReminders(reminders, start - 15 * MINUTE).length, 1);
  assert.equal(dueReminders(reminders, start - 1 * MINUTE).length, 1);
  assert.deepEqual(dueReminders(reminders, start), [], 'not after kickoff');
  assert.deepEqual(dueReminders(reminders, start + 5 * MINUTE), []);
  // Another game due first sorts first.
  const early = { ...match, id: '100', start: start - 10 * MINUTE };
  const together = addReminder(reminders, early, now);
  const due = dueReminders(together, start - 12 * MINUTE);
  assert.deepEqual(due.map((reminder) => reminder.id), ['100', '401234']);
  // Marking it shown stops it coming back.
  const fired = markReminderFired(reminders, 'm:401234', start - 10 * MINUTE);
  assert.equal(fired['m:401234'].firedAt, start - 10 * MINUTE);
  assert.deepEqual(dueReminders(fired, start - 5 * MINUTE), []);
  assert.equal(markReminderFired(fired, 'missing', 1)['m:401234'].firedAt, start - 10 * MINUTE);
});

test('old reminders are pruned after the match and days later', () => {
  const reminders = addReminder(addReminder({}, match, start - 60 * MINUTE), { ...match, id: 'old', start: start - 48 * 60 * MINUTE }, start - 60 * MINUTE);
  const kept = pruneReminders(reminders, start + 23 * 60 * MINUTE);
  assert.deepEqual(Object.keys(kept), ['m:401234']);
  assert.deepEqual(pruneReminders(reminders, start + 25 * 60 * MINUTE), {});
  assert.deepEqual(pruneReminders({ bad: { start: 'x' } }, start), {});
});

test('calendar file: two-hour UTC event with a 15-minute alert, escaped text and safe filename', () => {
  const now = Date.UTC(2026, 11, 17, 12, 0, 0);
  const text = icsForMatch({ ...match, home: { name: 'Arsenal, FC' }, venue: 'Old Trafford; Manchester' }, now);
  assert.ok(text.endsWith('\r\n'));
  assert.ok(text.includes('BEGIN:VCALENDAR\r\nVERSION:2.0'));
  assert.ok(text.includes('BEGIN:VEVENT'));
  assert.ok(text.includes('UID:m:401234@multigrid.club'));
  assert.ok(text.includes(`DTSTAMP:20261217T120000Z`));
  assert.ok(text.includes(`DTSTART:${new Date(start).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')}`));
  assert.ok(text.includes(`DTEND:${new Date(start + 2 * 60 * MINUTE).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')}`));
  assert.ok(text.includes('SUMMARY:Arsenal\\, FC v Man Utd'));
  assert.ok(text.includes('LOCATION:Old Trafford\\; Manchester'));
  assert.ok(text.includes('BEGIN:VALARM\r\nTRIGGER:-PT15M\r\nACTION:DISPLAY'));
  assert.ok(text.includes('DESCRIPTION:Arsenal\\, FC v Man Utd starts in 15 minutes'));
  const flat = text.replace(/\r\n /g, '');
  assert.ok(flat.includes('TV: Peacock Premium\\, Sky Sports'));
  assert.equal(icsForMatch({ ...match, start: 0 }, now), '');
  assert.equal(icsFilename({ ...match, home: { name: 'Arsenal, FC' } }), 'arsenal-fc-v-man-utd.ics');
  assert.equal(icsFilename({ home: '', away: '' }), 'home-v-away.ics');
  // Long description lines are folded with CRLF + space, still one valid property per line join.
  assert.ok(flat.includes('DESCRIPTION:Watch on MULTIGRID\\nCompetition: Premier League\\nTV: Peacock Premium\\, Sky Sports\\nhttps://multigrid.club'));
});
