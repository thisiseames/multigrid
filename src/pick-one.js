// Pick One: two cards, "Which would you rather watch?", about 10 rounds, then 3 picks for tonight. Each pick
// also teaches the taste The Multigrid Ten uses. Here without the page so it can be tested.
// Plan and hand-off notes: notes/plans/pick-one.md.

import { ratingOf, titleKey } from './for-you.js';

export const FROM_YEAR = 1990; // owner: "cap it at 1990"
export const ROUNDS = 10;
const SPREAD_ROUNDS = 4; // the first pairs are far apart, to find the broad lean
const K = 32; // Elo step

const keyOf = (entry) => titleKey(entry?.title);
const decadeOf = (entry) => Math.floor((Number(entry?.year) || 0) / 10) * 10;

/**
 * The titles Pick One shows: catalog.json's titles and classics (both have genres, pictures and scores),
 * from 1990 on, one per title. `kind`: 'film', 'show' or '' for both.
 */
export function poolOf(catalog, kind = '') {
  const out = new Map();
  for (const entry of [...(catalog?.titles ?? []), ...(catalog?.classics ?? [])]) {
    const key = keyOf(entry);
    if (!key || !entry.image || !(entry.genres?.length) || (Number(entry.year) || 0) < FROM_YEAR) continue;
    if (kind && entry.kind !== kind) continue;
    if (!out.has(key)) out.set(key, { ...entry, key });
  }
  return [...out.values()];
}

/** An empty taste: Pick One's choices ({ w: winner key, l: loser key, at }) and the Seen it marks. */
export const emptyTaste = () => ({ picks: [], seen: [] });

/** Genre leanings from Pick One's choices, starting from a base (the Ten's favourites/watched weights). */
export function genreWeights(taste, pool, base = {}) {
  const byKey = new Map(pool.map((entry) => [entry.key, entry]));
  const weights = { ...base };
  for (const pick of taste?.picks ?? []) {
    for (const genre of byKey.get(pick.w)?.genres ?? []) weights[genre] = (weights[genre] || 0) + 1;
    for (const genre of byKey.get(pick.l)?.genres ?? []) weights[genre] = (weights[genre] || 0) - 0.5;
  }
  return weights;
}

/** Each title's Elo score from the choices (1500 to start). */
export function eloOf(taste) {
  const elo = new Map();
  const get = (key) => elo.get(key) ?? 1500;
  for (const pick of taste?.picks ?? []) {
    const w = get(pick.w);
    const l = get(pick.l);
    const expected = 1 / (1 + 10 ** ((l - w) / 400));
    elo.set(pick.w, w + K * (1 - expected));
    elo.set(pick.l, l - K * (1 - expected));
  }
  return elo;
}

// A small, seedable random (tests pass a fixed one).
export const randomOf = (seed = Date.now()) => {
  let state = seed >>> 0 || 1;
  return () => { state = (state * 1664525 + 1013904223) >>> 0; return state / 4294967296; };
};

const fit = (entry, weights) => {
  const genres = entry.genres || [];
  if (!genres.length) return 0;
  return genres.reduce((sum, genre) => sum + (weights[genre] || 0), 0) / genres.length;
};
const known = (entry) => Math.min(1, Math.log10((Number(entry.imdbVotes) || 0) + 10) / 6); // well-known titles first

/**
 * The next pair, or null when the pool runs out. `shown` is this session's keys (never repeated), `skip` the
 * keys never to show (favourites, watched, Seen it). Early rounds: two well-known titles with no genre in
 * common from different decades. Later: two from your leading genres that differ (decade or tone).
 */
export function nextPair(pool, { round = 0, weights = {}, shown = new Set(), skip = new Set(), random = Math.random } = {}) {
  const open = pool.filter((entry) => !shown.has(entry.key) && !skip.has(entry.key));
  if (open.length < 2) return null;
  const pickFrom = (list) => list[Math.floor(random() * list.length)];
  const famous = [...open].sort((a, b) => known(b) * (0.5 + ratingOf(b)) - known(a) * (0.5 + ratingOf(a)));
  if (round < SPREAD_ROUNDS || !Object.values(weights).some((value) => value > 0)) {
    const top = famous.slice(0, 120);
    const first = pickFrom(top);
    const apart = top.filter((entry) => entry !== first && !entry.genres.some((genre) => first.genres.includes(genre)) && decadeOf(entry) !== decadeOf(first));
    const second = pickFrom(apart.length ? apart : top.filter((entry) => entry !== first));
    return second ? [first, second] : null;
  }
  // Narrowing: titles that fit your lean, then a contrast within them.
  const fitting = [...open].sort((a, b) => (fit(b, weights) + known(b) * 0.3) - (fit(a, weights) + known(a) * 0.3)).slice(0, 60);
  const first = pickFrom(fitting.slice(0, 20));
  const contrast = fitting.filter((entry) => entry !== first && entry.genres.some((genre) => first.genres.includes(genre))
    && (decadeOf(entry) !== decadeOf(first) || Math.abs(ratingOf(entry) - ratingOf(first)) > 0.08));
  const second = pickFrom(contrast.length ? contrast : fitting.filter((entry) => entry !== first));
  return second ? [first, second] : null;
}

/**
 * Three picks for tonight: titles not shown this session and not skipped, scored by how they fit your genre lean,
 * their scores, and being "More like this" for a title you picked (similar.json). Different lead genres.
 */
export function picksFor(pool, { taste, weights = {}, shown = new Set(), skip = new Set(), similar = null, count = 3 } = {}) {
  const winners = new Set((taste?.picks ?? []).map((pick) => pick.w));
  const neighbours = new Set();
  for (const group of [similar?.films, similar?.shows]) {
    for (const [name, entry] of Object.entries(group ?? {})) {
      if (!winners.has(titleKey(name)) && !winners.has(titleKey(entry?.name))) continue;
      for (const item of entry?.items ?? []) neighbours.add(titleKey(item.title));
    }
  }
  const top = Math.max(1, ...Object.values(weights));
  const scored = pool
    .filter((entry) => !shown.has(entry.key) && !skip.has(entry.key))
    .map((entry) => ({ entry, score: 0.55 * (fit(entry, weights) / top) + 0.3 * ratingOf(entry) + (neighbours.has(entry.key) ? 0.25 : 0) + 0.05 * known(entry) }))
    .sort((a, b) => b.score - a.score);
  const out = [];
  const leads = new Set();
  for (const { entry } of scored) {
    const lead = entry.genres[0] || '';
    if (leads.has(lead) && scored.length > count * 3) continue;
    out.push(entry);
    leads.add(lead);
    if (out.length >= count) break;
  }
  return out;
}

/** Taste merged from two devices (sync): every choice once, every Seen it once. */
export function mergeTaste(a, b) {
  const picks = new Map();
  for (const pick of [...(a?.picks ?? []), ...(b?.picks ?? [])]) if (pick?.w && pick?.l) picks.set(`${pick.w}|${pick.l}|${pick.at}`, pick);
  return { picks: [...picks.values()].sort((x, y) => (x.at || 0) - (y.at || 0)).slice(-500), seen: [...new Set([...(a?.seen ?? []), ...(b?.seen ?? [])])].slice(-1000) };
}
