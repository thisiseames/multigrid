// Daily mixes (Music): 3–6 mixes a day made from your own artists, grouped by how alike they are, each ~50 songs of
// your artists' top songs and their similar artists'. Here without the page so it can be tested.
// Plan and hand-off notes: notes/plans/daily-mixes.md.
import { artistKey } from './pick-artists.js';
import { songKey } from './song-radio.js';

export const MAX_MIXES = 6;
export const MIX_SIZE = 50;
const SHARED_LINK = 2; // similar artists two of yours must share to count as alike

/** The day the mixes belong to: a new day starts at 6 am (local). "2026-11-30". */
export function mixDay(now = new Date()) {
  const at = new Date(now.getTime() - 6 * 3600000);
  return `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}-${String(at.getDate()).padStart(2, '0')}`;
}

/** A shuffle that's the same all day and different the next (seeded by the day and the mix). */
export function dayShuffle(list, seed) {
  let h = 2166136261;
  for (const char of String(seed)) h = Math.imul(h ^ char.charCodeAt(0), 16777619);
  const random = () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  const out = [...(list || [])];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** How alike two of your artists are: listed as similar (either way) counts most, then similar artists they share. */
function affinity(a, b) {
  const names = (row) => new Set((row.similar || []).slice(0, 40).map((entry) => artistKey(entry.name)));
  const sa = names(a);
  const sb = names(b);
  const direct = (sa.has(artistKey(b.artist)) ? 1 : 0) + (sb.has(artistKey(a.artist)) ? 1 : 0);
  let shared = 0;
  for (const key of sa) if (sb.has(key)) shared += 1;
  return direct * 10 + (shared >= SHARED_LINK ? shared : 0);
}

/**
 * Your artists in groups of alike ones. `rows` = [{ artist, similar: [{ name }] }] (your artists, in Music order).
 * The closest pairs join first, a group never past ⌈n / 3⌉ (at least 3) so one style doesn't swallow everything.
 * An artist alike to none of your others is a mix of its own while there's room (up to 6 mixes, biggest first);
 * past that it joins the group it's most like, or is left out if it's like none of them.
 * Fewer than 4 artists: one group of everyone.
 */
export function groupArtists(rows) {
  const list = (rows || []).filter((row) => row?.artist);
  if (!list.length) return [];
  if (list.length < 4) return [list.map((row) => row.artist)];
  const cap = Math.max(3, Math.ceil(list.length / 3));
  const group = list.map((_, i) => i);
  const members = list.map((_, i) => [i]);
  const pairs = [];
  for (let i = 0; i < list.length; i += 1) {
    for (let j = i + 1; j < list.length; j += 1) {
      const score = affinity(list[i], list[j]);
      if (score > 0) pairs.push({ i, j, score });
    }
  }
  pairs.sort((x, y) => y.score - x.score || x.i - y.i || x.j - y.j);
  for (const { i, j } of pairs) {
    const gi = group[i];
    const gj = group[j];
    if (gi === gj || members[gi].length + members[gj].length > cap) continue;
    for (const k of members[gj]) group[k] = gi;
    members[gi].push(...members[gj]);
    members[gj] = [];
  }
  const all = members.filter((m) => m.length).sort((a, b) => b.length - a.length || a[0] - b[0]);
  const groups = all.slice(0, MAX_MIXES);
  // Past six, an artist joins the group it's most like (left out when it's like none of them).
  for (const extra of all.slice(MAX_MIXES)) {
    for (const k of extra) {
      let best = null;
      let bestScore = 0;
      for (const g of groups) {
        const score = g.reduce((sum, m) => sum + affinity(list[k], list[m]), 0);
        if (score > bestScore) { best = g; bestScore = score; }
      }
      best?.push(k);
    }
  }
  return groups
    .map((g) => g.sort((a, b) => a - b))
    .sort((a, b) => b.length - a.length || a[0] - b[0])
    .slice(0, MAX_MIXES)
    .map((g) => g.map((k) => list[k].artist));
}

/** The mix's name: its most-played artist (ties: `fans`, the most popular, then first) — "Drake Mix"; `rest` = the others. */
export function mixName(artists, plays = {}, fans = {}) {
  const count = (name, from) => Number(from[artistKey(name)]) || 0;
  const lead = [...artists].sort((a, b) => count(b, plays) - count(a, plays) || count(b, fans) - count(a, fans) || artists.indexOf(a) - artists.indexOf(b))[0] || '';
  return { lead, name: `${lead} Mix`, rest: artists.filter((name) => name !== lead) };
}

/**
 * One mix's songs: `own` = [{ artist, songs }] (the group's artists), `others` = [{ artist, songs }] (their similar
 * artists you don't have). 3 of yours to 2 of theirs, ~50 songs, each artist's songs shuffled for the day, no artist
 * twice in a row, songs heard this week (`heard`, song keys) last.
 */
export function buildMix({ own = [], others = [], heard = null, seed = '', size = MIX_SIZE } = {}) {
  const seen = new Set();
  const fresh = (song) => song?.title && song?.artist && !seen.has(songKey(song)) && seen.add(songKey(song));
  const pool = (groups, salt) => {
    const lists = dayShuffle(groups, `${seed}|${salt}`).map((g) => dayShuffle((g.songs || []).filter(fresh), `${seed}|${g.artist}`));
    const out = [];
    const longest = Math.max(0, ...lists.map((l) => l.length));
    for (let r = 0; r < longest; r += 1) for (const l of lists) if (l[r]) out.push(l[r]);
    return heard?.size ? [...out.filter((s) => !heard.has(songKey(s))), ...out.filter((s) => heard.has(songKey(s)))] : out;
  };
  const mine = pool(own, 'own');
  const theirs = pool(others, 'others');
  const out = [];
  while (out.length < size && (mine.length || theirs.length)) {
    for (let k = 0; k < 3 && mine.length && out.length < size; k += 1) out.push(mine.shift());
    for (let k = 0; k < 2 && theirs.length && out.length < size; k += 1) out.push(theirs.shift());
  }
  // Never the same artist twice in a row (as far as the list allows).
  const spread = [];
  const rest = [...out];
  while (rest.length) {
    const last = artistKey(spread[spread.length - 1]?.artist);
    let at = rest.findIndex((song) => artistKey(song.artist) !== last);
    if (at < 0) at = 0;
    spread.push(rest.splice(at, 1)[0]);
  }
  return spread;
}

/** Which artists the Music player plays most: { artistKey: plays }, kept on this device. */
export const PLAYS_KEY = 'multigrid.musicplays.v1';
export function readPlays(storage = globalThis.localStorage) {
  try { return JSON.parse(storage?.getItem(PLAYS_KEY) || '{}') || {}; } catch { return {}; }
}
export function notePlay(artist, storage = globalThis.localStorage) {
  const key = artistKey(artist);
  if (!key) return;
  const plays = readPlays(storage);
  plays[key] = (plays[key] || 0) + 1;
  try { storage?.setItem(PLAYS_KEY, JSON.stringify(plays)); } catch { /* full: not counted */ }
}
