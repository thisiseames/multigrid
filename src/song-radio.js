// Song radio (Music): a queue that never ends — the artist's top songs mixed with songs from similar artists.
// Here without the page so it can be tested. Plan and hand-off notes: notes/plans/song-radio.md.
import { artistKey } from './pick-artists.js';

export const SIMILAR_START = 10; // similar artists in the first mix
export const REFILL_AT = 5; // songs left when more are added
export const QUICK_SKIP = 30; // seconds: a skip before this removes the artist from this radio

export const songKey = (song) => `${artistKey(song?.artist)}|${artistKey(String(song?.title || '').replace(/\s*[([].*?[)\]]\s*/g, ' '))}`;

/** Moves a song so the same artist isn't twice in a row (as far as the list allows). */
function spread(list, before = null) {
  const out = [];
  const rest = [...list];
  let last = before ? artistKey(before.artist) : '';
  while (rest.length) {
    let at = rest.findIndex((song) => artistKey(song.artist) !== last);
    if (at < 0) at = 0;
    const [song] = rest.splice(at, 1);
    out.push(song);
    last = artistKey(song.artist);
  }
  return out;
}

/** Songs heard this week go after the rest, each part in its order. */
const heardLast = (list, heard) => (heard?.size
  ? [...list.filter((song) => !heard.has(songKey(song))), ...list.filter((song) => heard.has(songKey(song)))]
  : list);

/** Each artist's first song, then each one's second, … */
export function roundRobin(groups) {
  const lists = (groups || []).map((group) => (group?.songs || []).filter((song) => song?.title));
  const out = [];
  const longest = Math.max(0, ...lists.map((list) => list.length));
  for (let round = 0; round < longest; round += 1) for (const list of lists) if (list[round]) out.push(list[round]);
  return out;
}

/**
 * The radio's first queue. `seed` = the song it starts from (or null), `own` = the artist's top songs,
 * `others` = [{ artist, songs }] best match first. One of the artist's to every two from others; the seed first;
 * no song twice; never the same artist twice in a row; songs in `heard` (keys) after the rest.
 */
export function mixRadio({ seed = null, own = [], others = [], heard = null } = {}) {
  const seen = new Set();
  const fresh = (song) => song?.title && song?.artist && !seen.has(songKey(song)) && seen.add(songKey(song));
  if (seed) seen.add(songKey(seed));
  const mine = heardLast((own || []).filter(fresh), heard);
  const theirs = heardLast(roundRobin(others).filter(fresh), heard);
  const out = [];
  while (mine.length || theirs.length) {
    if (mine.length) out.push(mine.shift());
    for (let step = 0; step < 2 && theirs.length; step += 1) out.push(theirs.shift());
  }
  const head = seed?.title ? [seed] : [];
  return [...head, ...spread(out, head[0])];
}

/** More songs on the end: new ones only, spread after what's already queued. */
export function refillRadio(queue, more, { heard = null } = {}) {
  const have = new Set((queue || []).map(songKey));
  const fresh = (more || []).filter((song) => song?.title && song?.artist && !have.has(songKey(song)) && have.add(songKey(song)));
  return [...(queue || []), ...spread(heardLast(fresh, heard), queue?.[queue.length - 1])];
}

/** Whether to add more: `REFILL_AT` songs or fewer after the one playing. */
export const radioNeedsMore = (queue, index) => (queue?.length || 0) - index - 1 <= REFILL_AT;

/** A quick skip: the artist's songs after `index` leave the queue. */
export function dropArtist(queue, index, artist) {
  const key = artistKey(artist);
  const kept = (queue || []).filter((song, at) => at <= index || artistKey(song.artist) !== key);
  return [...kept.slice(0, index + 1), ...spread(kept.slice(index + 1), kept[index])];
}

/** Removes one queued song (never the one playing). */
export const removeFromRadio = (queue, index, at) => (at === index ? queue : (queue || []).filter((_, i) => i !== at));

/**
 * Who the radio grows from next: artists of songs played to the end (newest first) not yet grown from, then the
 * starting artist. `similar` lists already used are skipped by the page.
 */
export function nextSeedArtist(liked, grown, start) {
  const done = new Set((grown || []).map(artistKey));
  return [...(liked || [])].reverse().find((name) => !done.has(artistKey(name))) || start;
}

/** Songs heard in the last 7 days: { songKey: when }, kept on this device. */
export const HEARD_KEY = 'multigrid.radioheard.v1';
export const HEARD_DAYS = 7;
const DAY = 86400000;
const heardStore = (storage = globalThis.localStorage) => { try { return JSON.parse(storage?.getItem(HEARD_KEY) || '{}') || {}; } catch { return {}; } };
export function readHeard({ storage = globalThis.localStorage, now = Date.now() } = {}) {
  return new Set(Object.entries(heardStore(storage)).filter(([, at]) => now - at < HEARD_DAYS * DAY).map(([key]) => key));
}
export function markHeard(song, { storage = globalThis.localStorage, now = Date.now() } = {}) {
  if (!song?.title) return;
  const kept = Object.fromEntries(Object.entries(heardStore(storage)).filter(([, at]) => now - at < HEARD_DAYS * DAY));
  kept[songKey(song)] = now;
  try { storage?.setItem(HEARD_KEY, JSON.stringify(kept)); } catch { /* full: not remembered */ }
}

const words = (text) => String(text || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').split(' ').filter((word) => word.length > 1);
const squash = (text) => words(text).join('');
const NOT_THE_SONG = /\b(mix|live|cover|karaoke|instrumental|reaction|remix|sped up|slowed|8d|nightcore|tutorial|lesson|piano version|guitar|1 hour|10 hours|loop)\b/i;

/**
 * The song's video from a YouTube search ([{ id, title, channel }]): titles naming the whole song only (no covers,
 * remixes, live or sped-up versions). The artist's own channel first ("KendrickLamarVEVO", "Drake - Topic", "Drake"),
 * then a title saying "official", then the first fit.
 */
export function pickRadioVideo(results, song) {
  const want = words(String(song?.title || '').replace(/\s*[([].*?[)\]]\s*/g, ' '));
  const artist = squash(String(song?.artist || '').split(/,| & | feat\.? | ft\.? /i)[0]);
  if (!want.length || !artist) return '';
  const fits = (results || []).filter((video) => {
    if (!video?.id || NOT_THE_SONG.test(video.title || '')) return false;
    const have = new Set(words(video.title));
    return want.every((word) => have.has(word));
  });
  const theirs = (video) => squash(video.channel).includes(artist);
  const named = (video) => squash(video.title).includes(artist);
  return (fits.find(theirs) || fits.find((video) => named(video) && /official/i.test(video.title)) || fits.find(named) || null)?.id || '';
}

/* Chart stations (notes/plans/chart-stations.md): a Billboard chart in order, then a radio from its artists. */
export const STATION_CHARTS = ['hot-100', 'canadian-hot-100', 'r-and-b-hip-hop-streaming-songs', 'latin-streaming-songs', 'billboard-u-s-afrobeats-songs', 'billboard-200'];
const STATION_NAMES = { 'r-and-b-hip-hop-streaming-songs': 'R&B/Hip-Hop', 'latin-streaming-songs': 'Latin' };

/** The stations, in the Music menu's order, from charts.json's charts. */
export function stationsOf(charts) {
  const byId = new Map((charts || []).filter((chart) => chart?.entries?.length).map((chart) => [chart.id, chart]));
  return STATION_CHARTS.filter((id) => byId.has(id)).map((id) => ({ ...byId.get(id), name: STATION_NAMES[id] || byId.get(id).name }));
}

/** How an entry moved: "↑3", "↓2", "NEW", "BACK" (a re-entry), or '' (held, or unknown). */
export function chartMove(entry) {
  if (entry?.mark === 'new') return 'NEW';
  if (entry?.mark === 're-entry') return 'BACK';
  const last = Number(entry?.last);
  const rank = Number(entry?.rank);
  if (!last || !rank) return '';
  if (last > rank) return `↑${last - rank}`;
  if (last < rank) return `↓${rank - last}`;
  return ''; // held its place
}

/** "#4 · ↑3" */
export const chartLabel = (place) => (place ? [`#${place.rank}`, place.move].filter(Boolean).join(' · ') : '');

/**
 * A station's opening queue: the chart in order. A song chart's entries are songs (with the job's video when it has
 * one); an album chart's are albums, whose song the page picks when it's their turn (`fromAlbum`).
 */
export function stationQueue(chart) {
  return (chart?.entries || []).filter((entry) => entry?.title && entry?.artist).map((entry) => ({
    title: entry.title,
    artist: entry.artist,
    cover: entry.image || '',
    ...(entry.video ? { id: entry.video } : {}),
    ...(chart.kind === 'album' ? { fromAlbum: entry.title } : {}),
    place: { rank: entry.rank, move: chartMove(entry) },
  }));
}

/** A chart credit's lead artist: "DJ Goja, Jason Derulo & Melody" → "DJ Goja" ("Tyler, The Creator" stays whole). */
export function creditLead(credit) {
  const lead = String(credit || '').split(/\s+(?:&|x|and|with|featuring|feat\.?|ft\.?)\s+|\s+\/\s+/i)[0].trim();
  const [first, ...rest] = lead.split(/,\s*/);
  return rest.length && !/^the\s/i.test(rest[0]) ? first.trim() : lead;
}
