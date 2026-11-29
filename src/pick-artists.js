// Pick One for artists: two artists you don't have yet, "Which would you rather follow?", about 10 rounds, then
// Artists for you with + Add. Here without the page so it can be tested. Plan: notes/plans/pick-artists.md.
//
// Taste: { picks: [{ w, l, at }], known: [key] } — keys are normalised names. Picks and "Already know them" sync.

import { isMine } from './fans-also-like.js';

export const ROUNDS = 10;
export const RESULTS = 6;
const SPREAD_ROUNDS = 4; // the first pairs are far apart, to find the broad lean

export const artistKey = (name) => String(name || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
  .replace(/&/g, ' and ').replace(/\$/g, 's').replace(/[^a-z0-9]+/g, ' ').trim();

export const emptyArtistTaste = () => ({ picks: [], known: [] });

/** The lead artist of a chart credit: "Tame Impala & JENNIE" → "Tame Impala", "Drake Featuring SZA" → "Drake". */
export function leadArtist(credit) {
  // Not commas: "Tyler, The Creator" is one artist (a credit Deezer can't match is simply left out).
  return String(credit || '').split(/\s+(?:&|x|and|with|featuring|feat\.?|ft\.?)\s+|\s+\/\s+/i)[0].trim();
}

/**
 * Everyone Pick One can show: artists similar to yours (`rows` = [{ artist: your name, similar: [{ name, mbid,
 * score }] }]) and the charts' lead artists (`chartNames`). Yours and the ones you know are left out.
 * Each: { key, name, mbid, because: [your names], weight, chart }.
 */
export function artistPool(rows, chartNames, mine, known = []) {
  const skip = new Set(known);
  const out = new Map();
  const take = (name, mbid) => {
    const key = artistKey(name);
    if (!key || skip.has(key) || isMine({ name, comment: '' }, mine)) return null;
    if (!out.has(key)) out.set(key, { key, name, mbid: mbid || '', because: [], weight: 0, chart: false });
    return out.get(key);
  };
  for (const { artist, similar } of rows || []) {
    const top = (similar || []).slice(0, 30);
    const best = top[0]?.score || 1;
    for (const entry of top) {
      if (isMine(entry, mine)) continue;
      const item = take(entry.name, entry.mbid);
      if (!item) continue;
      if (!item.mbid && entry.mbid) item.mbid = entry.mbid;
      if (!item.because.includes(artist)) item.because.push(artist);
      item.weight += (Number(entry.score) || 0) / best;
    }
  }
  for (const name of chartNames || []) {
    const item = take(name, '');
    if (item) { item.chart = true; item.weight += 0.3; }
  }
  return [...out.values()];
}

/** Wins and losses per artist key, from the choices. */
function tally(taste) {
  const wins = new Map();
  const losses = new Map();
  for (const pick of taste?.picks ?? []) {
    wins.set(pick.w, (wins.get(pick.w) || 0) + 1);
    losses.set(pick.l, (losses.get(pick.l) || 0) + 1);
  }
  return { wins, losses };
}

/**
 * Where your picks point: for each artist key, how many of the artists you picked list it as similar.
 * `similarOf` = Map(picked key → [{ name }]) (each pick's own similar list, fetched as you go).
 */
export function neighbours(taste, similarOf) {
  const { wins } = tally(taste);
  const out = new Map();
  for (const [key, count] of wins) {
    for (const entry of similarOf?.get(key) ?? []) {
      const other = artistKey(entry.name);
      if (other && other !== key) out.set(other, (out.get(other) || 0) + count);
    }
  }
  return out;
}

const pickFrom = (list, random) => list[Math.floor(random() * list.length)];
const sameCircle = (a, b) => a.because.some((name) => b.because.includes(name));

/**
 * The next pair, or null when the pool runs out. `shown` = this session's keys, never repeated. Early rounds: two
 * well-matched artists close to different ones of yours (or a chart artist). Later: mostly artists your picks
 * point to, against one from elsewhere so each choice still tells something.
 */
export function nextArtistPair(pool, { round = 0, taste = null, near = new Map(), shown = new Set(), random = Math.random } = {}) {
  const open = pool.filter((item) => !shown.has(item.key));
  if (open.length < 2) return null;
  const ranked = [...open].sort((a, b) => b.because.length - a.because.length || b.weight - a.weight);
  if (round < SPREAD_ROUNDS || !(taste?.picks?.length) || !near.size) {
    const first = pickFrom(ranked.slice(0, 40), random);
    const apart = ranked.slice(0, 80).filter((item) => item !== first && (item.chart !== first.chart || !sameCircle(item, first)));
    const second = pickFrom(apart.length ? apart : ranked.filter((item) => item !== first), random);
    return second ? [first, second] : null;
  }
  const close = open.filter((item) => near.has(item.key)).sort((a, b) => near.get(b.key) - near.get(a.key) || b.weight - a.weight);
  const first = pickFrom((close.length ? close : ranked).slice(0, 8), random);
  // Late rounds: two of the close ones; otherwise a close one against the wider pool.
  const pool2 = round >= SPREAD_ROUNDS + 3 && close.length > 2 ? close.slice(0, 12) : ranked.slice(0, 60);
  const others = pool2.filter((item) => item !== first);
  const second = pickFrom(others.length ? others : ranked.filter((item) => item !== first), random);
  return second ? [first, second] : null;
}

/**
 * Artists for you: the ones you picked and the ones your picks point to, best first; not your own, not the ones
 * you know, and not ones you only ever passed over.
 */
export function artistsForYou(pool, { taste, near = new Map(), count = RESULTS } = {}) {
  const { wins, losses } = tally(taste);
  const known = new Set(taste?.known ?? []);
  return pool
    .filter((item) => !known.has(item.key) && ((wins.get(item.key) || 0) > 0 || near.has(item.key)))
    .map((item) => ({
      item,
      score: 2 * (wins.get(item.key) || 0) - 1.2 * (losses.get(item.key) || 0) + 1.5 * (near.get(item.key) || 0) + 0.2 * item.because.length + 0.1 * item.weight,
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map(({ item }) => item);
}

/** Taste from two devices (sync): every choice once, every "Already know them" once. */
export function mergeArtistTaste(a, b) {
  const picks = new Map();
  for (const pick of [...(a?.picks ?? []), ...(b?.picks ?? [])]) if (pick?.w && pick?.l) picks.set(`${pick.w}|${pick.l}|${pick.at}`, pick);
  return {
    picks: [...picks.values()].sort((x, y) => (x.at || 0) - (y.at || 0)).slice(-500),
    known: [...new Set([...(a?.known ?? []), ...(b?.known ?? [])])].slice(-1000),
  };
}
