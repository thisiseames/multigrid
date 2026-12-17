// Match reminders: saved per device, checked against the device clock, and calendar (.ics) files
// with a 15-minute alert built in. Pure helpers over plain objects; no network or account.

export const REMINDER_MINUTES = 15;
export const REMINDER_STORE = 'multigrid.matchreminders.v1';
const MINUTE = 60 * 1000;
const KEEP_AFTER_START = 24 * 60 * 60 * 1000;

const sideName = (side) => String(typeof side === 'string' ? side : side?.name || '').trim();
const clean = (value) => String(value ?? '').trim();

/** Stable key for a fixture: ESPN's id when there is one, else kickoff + teams. */
export function matchKey(match) {
  const id = clean(match?.id);
  if (id) return `m:${id}`;
  const start = Number(match?.start) || 0;
  return `t:${start}:${sideName(match?.home)}v${sideName(match?.away)}`;
}

/** "Arsenal v Man Utd" from a match or a saved reminder. */
export function matchTitle(match) {
  const home = sideName(match?.home) || 'Home';
  const away = sideName(match?.away) || 'Away';
  return `${home} v ${away}`;
}

/** A saved reminder made safe, or null when malformed / already long past. */
export function cleanReminder(saved, now = Date.now()) {
  if (!saved || typeof saved !== 'object') return null;
  const start = Number(saved.start);
  if (!Number.isFinite(start) || start <= 0) return null;
  const home = clean(saved.home);
  const away = clean(saved.away);
  if (!home || !away) return null;
  const minutes = Number(saved.minutes);
  return {
    key: clean(saved.key) || matchKey({ id: saved.id, start, home, away }),
    id: clean(saved.id),
    start,
    home,
    away,
    league: clean(saved.league),
    tv: Array.isArray(saved.tv) ? saved.tv.map(clean).filter(Boolean).slice(0, 6) : [],
    venue: clean(saved.venue),
    minutes: Number.isFinite(minutes) && minutes > 0 ? minutes : REMINDER_MINUTES,
    setAt: Number(saved.setAt) || now,
    firedAt: Number(saved.firedAt) || 0,
  };
}

/** Stored reminders (object keyed by matchKey), malformed entries dropped. */
export function readReminders(saved, now = Date.now()) {
  const out = {};
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return out;
  for (const entry of Object.values(saved)) {
    const reminder = cleanReminder(entry, now);
    if (reminder) out[reminder.key] = reminder;
  }
  return out;
}

/** The reminder saved for a fixture, or null. */
export function reminderFor(match, now = Date.now(), minutes = REMINDER_MINUTES) {
  if (!match || !Number.isFinite(Number(match.start)) || Number(match.start) <= 0) return null;
  return cleanReminder({
    key: matchKey(match),
    id: match.id,
    start: match.start,
    home: sideName(match.home),
    away: sideName(match.away),
    league: match.league,
    tv: match.tv,
    venue: match.venue,
    minutes,
    setAt: now,
    firedAt: 0,
  }, now);
}

export function hasReminder(reminders, match) {
  return Boolean(reminders && reminders[matchKey(match)]);
}

/** Returns a new map with the fixture's reminder added (replacing any old one). */
export function addReminder(reminders, match, now = Date.now(), minutes = REMINDER_MINUTES) {
  const reminder = reminderFor(match, now, minutes);
  const out = { ...(reminders || {}) };
  if (reminder) out[reminder.key] = reminder;
  return out;
}

/** Returns a new map without the fixture's reminder. */
export function removeReminder(reminders, match) {
  const out = { ...(reminders || {}) };
  delete out[matchKey(match)];
  return out;
}

/** When a reminder pops: `minutes` before kickoff. */
export function reminderTime(reminder) {
  const start = Number(reminder?.start) || 0;
  const minutes = Number(reminder?.minutes) || REMINDER_MINUTES;
  return start - minutes * MINUTE;
}

/** Reminders inside their alert window (15 minutes before kickoff until kickoff) and not yet shown. */
export function dueReminders(reminders, now = Date.now()) {
  return Object.values(readReminders(reminders, now))
    .filter((reminder) => !reminder.firedAt && now >= reminderTime(reminder) && now < reminder.start)
    .sort((a, b) => a.start - b.start);
}

/** Marks one reminder as shown so it doesn't alert again on the next check or reload. */
export function markReminderFired(reminders, key, now = Date.now()) {
  const current = reminders?.[key];
  if (!current) return { ...(reminders || {}) };
  return { ...reminders, [key]: { ...current, firedAt: now } };
}

/** Drops reminders more than a day past kickoff (and anything malformed). */
export function pruneReminders(reminders, now = Date.now()) {
  const out = {};
  for (const [key, reminder] of Object.entries(readReminders(reminders, now))) {
    if (reminder.start > now - KEEP_AFTER_START) out[key] = reminder;
  }
  return out;
}

const pad = (value) => String(value).padStart(2, '0');
const icsDate = (ms) => {
  const date = new Date(Number(ms) || 0);
  return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`;
};
const icsText = (value) => String(value ?? '')
  .replace(/\\/g, '\\\\')
  .replace(/\r?\n/g, '\\n')
  .replace(/([,;])/g, '\\$1');
const icsFold = (line) => {
  if (line.length <= 74) return line;
  const parts = [];
  for (let at = 0; at < line.length; at += 74) parts.push(`${at ? ' ' : ''}${line.slice(at, at + 74)}`);
  return parts.join('\r\n');
};

/** Calendar file text for an upcoming fixture: a two-hour event with a 15-minute alert. */
export function icsForMatch(match, now = Date.now()) {
  const start = Number(match?.start);
  if (!Number.isFinite(start) || start <= 0) return '';
  const title = matchTitle(match);
  const end = start + 2 * 60 * MINUTE;
  const tv = Array.isArray(match?.tv) ? match.tv.map(clean).filter(Boolean) : [];
  const description = ['Watch on MULTIGRID', match?.league ? `Competition: ${match.league}` : '', tv.length ? `TV: ${tv.join(', ')}` : '', 'https://multigrid.club'].filter(Boolean).join('\n');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MULTIGRID//Match reminders//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${icsText(matchKey(match))}@multigrid.club`,
    `DTSTAMP:${icsDate(now)}`,
    `DTSTART:${icsDate(start)}`,
    `DTEND:${icsDate(end)}`,
    `SUMMARY:${icsText(title)}`,
    `DESCRIPTION:${icsText(description)}`,
    ...(match?.venue ? [`LOCATION:${icsText(match.venue)}`] : []),
    'URL:https://multigrid.club/',
    'BEGIN:VALARM',
    `TRIGGER:-PT${REMINDER_MINUTES}M`,
    'ACTION:DISPLAY',
    `DESCRIPTION:${icsText(`${title} starts in ${REMINDER_MINUTES} minutes`)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return `${lines.map(icsFold).join('\r\n')}\r\n`;
}

/** A safe download name like "arsenal-v-man-utd.ics". */
export function icsFilename(match) {
  const slug = matchTitle(match).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return `${slug || 'match'}.ics`;
}
