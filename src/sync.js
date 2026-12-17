// Favorites and saved layouts kept the same on every device you pair. Each device keeps its own
// full copy; an encrypted copy waits on free public Nostr relays (the same kind of server the
// phone remote uses) so a device that was off catches up when it opens. Only devices holding
// the sync secret can read it. Pairing: one device shows a short code for 10 minutes, the other
// types it in, and the secret passes across, encrypted with that code.
// Each favorite and layout carries the time it last changed, so the newest change wins.

const STATE_KEY = 'multigrid.sync.v1';
const SOCIAL_KEY = 'multigrid.sync.social.v1';
const RELAYS = ['wss://relay.primal.net', 'wss://relay.snort.social', 'wss://nos.lol', 'wss://relay.damus.io'];
const KIND = 30078; // Nostr's kind for an app's own data
const DOC_TAG = 'multigrid-sync';
const PAIR_TAG = 'multigrid-pair';
const CODE_LETTERS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export const PAIR_MINUTES = 10;
const FORGET_DELETED = 90 * 24 * 3600 * 1000;

/* ---------- What syncs, and merging (no network, so it can be tested) ---------- */

// Continue watching: the newest places sync, and files on a device stay on it.
const MAX_PLACES = 100;
const MAX_PICKS = 200;
const MAX_SEEN = 300;
const MAX_MUSIC = 12;
const PLACE_FIELDS = ['at', 'length', 'input', 'name', 'from', 'page'];

/** One Music Continue entry, trimmed to what another device needs to resume it. */
function syncMusicEntry(key, entry) {
  if (!entry || typeof entry !== 'object' || !Array.isArray(entry.tracks)) return null;
  const tracks = entry.tracks.filter((track) => track && /^[\w-]{11}$/.test(String(track.id || ''))).slice(0, 100).map((track) => ({
    id: String(track.id),
    url: /^https:\/\//.test(track.url || '') ? track.url : `https://www.youtube.com/watch?v=${track.id}`,
    title: String(track.title || 'Song'),
    artist: String(track.artist || ''),
    album: String(track.album || ''),
    cover: /^https:\/\//.test(track.cover || '') ? track.cover : '',
  }));
  const updatedAt = Number(entry.updatedAt);
  if (!tracks.length || !Number.isFinite(updatedAt)) return null;
  const albumInput = String(entry.albumInput || key || '');
  if (!albumInput) return null;
  return {
    albumInput,
    albumName: String(entry.albumName || 'Music'),
    artist: String(entry.artist || ''),
    cover: /^https:\/\//.test(entry.cover || '') ? entry.cover : '',
    title: String(entry.title || ''),
    index: Math.max(0, Math.floor(Number(entry.index) || 0)),
    at: Math.max(0, Math.round(Number(entry.at) || 0)),
    length: Math.max(0, Math.round(Number(entry.length) || 0)),
    tracks,
    videos: Boolean(entry.videos),
    kind: String(entry.kind || 'single'),
    updatedAt: Math.max(0, Math.round(updatedAt)),
    finished: Boolean(entry.finished),
  };
}

// The X folder always belongs to one device. YouTube subscriptions and TikTok follows can either
// sync or stay local, chosen on each device (off is for setting up someone else's MG).
const isXFolder = (group) => String(group || '').trim().toLocaleLowerCase() === 'x';
const isSocialFolder = (group) => String(group || '').trim().toLocaleLowerCase() === 'youtube';
const TIKTOK_FOLLOW = /^https?:\/\/(?:www\.)?tiktok\.com\/@[^/?#]+\/?(?:[?#].*)?$/i;
const isTikTokFollow = (input) => TIKTOK_FOLLOW.test(String(input || ''));
const isLocalFavorite = (favorite, social = true) => String(favorite?.input || '').startsWith('local:')
  || isXFolder(favorite?.group)
  || (!social && (isSocialFolder(favorite?.group) || isTikTokFollow(favorite?.input)));
const isLocalEntry = (key, entry, social = true) => (key === 'tkdock' && !social) || (Boolean(entry?.v)
  && (isXFolder(entry.v.group) || (!social && (isSocialFolder(entry.v.group) || isTikTokFollow(key.slice(2))))));
const withoutLocalEntries = (items, social = true) => Object.fromEntries(Object.entries(items || {}).filter(([key, entry]) => !isLocalEntry(key, entry, social)));

/** Whether YouTube and TikTok follows sync; true unless this device was set up for someone else. */
export function syncsSocial() {
  try { return localStorage.getItem(SOCIAL_KEY) !== 'local'; } catch { return true; }
}
export function setSyncsSocial(on) {
  try { localStorage.setItem(SOCIAL_KEY, on ? 'sync' : 'local'); } catch { /* not kept */ }
}

/** Every favorite, saved layout and Continue watching place as keyed items. Local items stay here. */
export function itemsOf({ favorites, layouts, places = {}, taste = null, tiktokDock = null, dock = null, artistTaste = null, tiktokSeen = null, shortsSeen = null, followStories = null, homeLayout = null, musicProgress = {} }, { social = true } = {}) {
  const items = {};
  for (const { input, name, group, logo, poster, sources } of favorites) {
    if (isLocalFavorite({ input, group }, social)) continue;
    items[`f:${input}`] = {
      name, group: group || '',
      ...(logo ? { logo } : {}),
      ...(poster ? { poster } : {}),
      ...(Array.isArray(sources) && sources.length ? { sources } : {}),
    };
  }
  for (const { name, savedAt, workspace } of layouts) items[`l:${name}`] = { savedAt: savedAt || 0, workspace };
  const newest = Object.entries(places).filter(([key, point]) => !key.startsWith('file:') && point && Number.isFinite(point.at))
    .sort(([, a], [, b]) => (b.saved || 0) - (a.saved || 0)).slice(0, MAX_PLACES);
  for (const [key, point] of newest) {
    items[`p:${key}`] = Object.fromEntries(PLACE_FIELDS.filter((field) => point[field] !== undefined && point[field] !== '').map((field) => [field, point[field]]));
  }
  // Music Continue: the newest 12 albums, playlists or singles (track, index, seconds) go to the other device.
  const musicEntries = Object.entries(musicProgress && typeof musicProgress === 'object' ? musicProgress : {})
    .map(([key, entry]) => [String(key), syncMusicEntry(key, entry)])
    .filter(([, entry]) => entry)
    .sort(([, a], [, b]) => b.updatedAt - a.updatedAt)
    .slice(0, MAX_MUSIC);
  for (const [key, entry] of musicEntries) items[`m:${key}`] = entry;
  // Pick One's taste (notes/plans/pick-one.md): the newest choices and Seen it marks, so The Multigrid Ten agrees
  // on every synced device.
  for (const pick of (taste?.picks ?? []).slice(-MAX_PICKS)) if (pick?.w && pick?.l) items[`tp:${pick.w}|${pick.l}|${pick.at || 0}`] = { w: pick.w, l: pick.l, at: pick.at || 0 };
  for (const key of (taste?.seen ?? []).slice(-MAX_SEEN)) if (key) items[`ts:${key}`] = 1;
  // Pick One for artists (notes/plans/pick-artists.md): its choices and "Already know them" marks.
  for (const pick of (artistTaste?.picks ?? []).slice(-MAX_PICKS)) if (pick?.w && pick?.l) items[`ap:${pick.w}|${pick.l}|${pick.at || 0}`] = { w: pick.w, l: pick.l, at: pick.at || 0 };
  for (const key of (artistTaste?.known ?? []).slice(-MAX_SEEN)) if (key) items[`ak:${key}`] = 1;
  // The TikTok favourites dock travels with TikTok follows: only when that setting is on (notes/plans/tiktok-dock.md).
  if (social && Array.isArray(tiktokDock)) items['tkdock'] = { list: tiktokDock };
  // The Dock's pins, added and removed tiles (notes/plans/phone-dock.md); "most opened" stays on each device.
  // Watched TikToks (notes/plans/tiktok-following.md): the newest 300, so Following starts with new ones everywhere.
  for (const [id, at] of Object.entries(tiktokSeen || {}).sort((a, b) => b[1] - a[1]).slice(0, 300)) items[`tw:${id}`] = at;
  // Watched Shorts, the same way (notes/plans/shorts-watched.md).
  for (const [id, at] of Object.entries(shortsSeen || {}).sort((a, b) => b[1] - a[1]).slice(0, 300)) items[`sw:${id}`] = at;
  // Followed Reader stories (notes/plans/follow-story.md): each thread, so following/unfollowing travels.
  for (const thread of Array.isArray(followStories) ? followStories : []) if (thread?.id) items[`fs:${thread.id}`] = { name: thread.name, words: thread.words, from: thread.from, at: thread.at, ...(thread.last ? { last: thread.last } : {}) };
  // Home's row order, hidden rows and banner (owner: the phone's order should match the laptop's).
  if (homeLayout && Array.isArray(homeLayout.order)) items['home'] = homeLayout;
  if (dock && typeof dock === 'object') items['dock'] = { pins: dock.pins || [], added: dock.added || [], hidden: dock.hidden || [] };
  return items;
}

/** What changed since last time: new, edited and removed items, each stamped with now. */
export function stamp(items, seen, now, keep = null) {
  const changes = {};
  for (const [key, value] of Object.entries(items)) {
    const h = JSON.stringify(value);
    if (seen[key]?.h !== h) changes[key] = { t: now, v: value };
  }
  for (const [key, known] of Object.entries(seen)) {
    if (!(key in items) && known.h !== null && !keep?.has(key)) changes[key] = { t: now, v: null };
  }
  return changes;
}

/** Both sides together: for each item, the newer change wins. Old removals are forgotten. */
export function merge(a, b, now = Date.now()) {
  const out = { ...a };
  for (const [key, entry] of Object.entries(b || {})) {
    if (!entry || !Number.isFinite(entry.t)) continue;
    if (!out[key] || entry.t > out[key].t) out[key] = entry;
  }
  for (const [key, entry] of Object.entries(out)) if (entry.v === null && now - entry.t > FORGET_DELETED) delete out[key];
  return out;
}

/** What this device has seen, from a merged doc. */
export const seenOf = (doc) => Object.fromEntries(Object.entries(doc).map(([key, { t, v }]) => [key, { t, h: v === null ? null : JSON.stringify(v) }]));

/** The favorites and layouts lists a doc stands for. Existing ones keep their place; files stay. */
export function listsOf(doc, { favorites, layouts }, { social = true } = {}) {
  const live = (prefix) => Object.entries(doc).filter(([key, entry]) => key.startsWith(prefix) && entry.v !== null);
  // Incoming local-only entries are ignored; a device's own X/YouTube/TikTok items stay even
  // when the doc says they were removed.
  const favs = new Map(live('f:').filter(([key, entry]) => !isLocalEntry(key, entry, social)).map(([key, entry]) => [key.slice(2), entry.v]));
  const kept = favorites.filter((item) => isLocalFavorite(item, social) || favs.has(item.input))
    .map((item) => {
      if (isLocalFavorite(item, social) || !favs.has(item.input)) return item;
      return { input: item.input, ...favs.get(item.input) };
    });
  const have = new Set(kept.map((item) => item.input));
  const added = [...favs].filter(([input]) => !have.has(input)).map(([input, value]) => ({ input, ...value }));
  const lays = live('l:').map(([key, entry]) => ({ name: key.slice(2), savedAt: entry.v.savedAt, workspace: entry.v.workspace }))
    .sort((x, y) => (y.savedAt || 0) - (x.savedAt || 0));
  // Places carry the time they last changed as "saved", so Continue watching keeps its order.
  const places = Object.fromEntries(live('p:').map(([key, entry]) => [key.slice(2), { ...entry.v, saved: entry.t }]));
  // Music Continue entries: the newest 12 by when they were last played on a device.
  const musicList = live('m:').map(([key, entry]) => {
    const value = entry.v && typeof entry.v === 'object' ? entry.v : null;
    if (!value) return null;
    const progressKey = key.slice(2);
    return [progressKey, { ...value, key: progressKey, updatedAt: Number(value.updatedAt) || entry.t || 0 }];
  }).filter(Boolean).sort((a, b) => b[1].updatedAt - a[1].updatedAt).slice(0, MAX_MUSIC);
  const musicProgress = Object.fromEntries(musicList);
  const taste = {
    picks: live('tp:').map(([, entry]) => entry.v).filter((pick) => pick?.w && pick?.l).sort((x, y) => (x.at || 0) - (y.at || 0)),
    seen: live('ts:').map(([key]) => key.slice(3)),
  };
  const tiktokSeen = Object.fromEntries(live('tw:').map(([key, entry]) => [key.slice(3), Number(entry.v) || entry.t]));
  const shortsSeen = Object.fromEntries(live('sw:').map(([key, entry]) => [key.slice(3), Number(entry.v) || entry.t]));
  const artistTaste = {
    picks: live('ap:').map(([, entry]) => entry.v).filter((pick) => pick?.w && pick?.l).sort((x, y) => (x.at || 0) - (y.at || 0)),
    known: live('ak:').map(([key]) => key.slice(3)),
  };
  const dock = doc.tkdock?.v?.list;
  const shared = doc.dock?.v;
  const followStories = live('fs:').map(([key, entry]) => ({ id: key.slice(3), ...entry.v })).filter((thread) => Array.isArray(thread.words)).sort((x, y) => (y.at || 0) - (x.at || 0));
  const home = doc.home?.v;
  return {
    ...(home && Array.isArray(home.order) ? { homeLayout: home } : {}),
    favorites: [...added, ...kept], layouts: lays, places, musicProgress, taste, artistTaste, tiktokSeen, shortsSeen, followStories,
    ...(social && Array.isArray(dock) ? { tiktokDock: dock } : {}),
    ...(shared && typeof shared === 'object' ? { dock: shared } : {}),
  };
}

/** A fresh pairing code like "K7Q2-M9XD". */
export function newCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  const letters = [...bytes].map((byte) => CODE_LETTERS[byte % CODE_LETTERS.length]).join('');
  return `${letters.slice(0, 4)}-${letters.slice(4)}`;
}
/** A typed code, tidied: capitals, no spaces or dashes. */
export const cleanCode = (text) => String(text || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

/* ---------- Encryption ---------- */

const enc = new TextEncoder();
const toB64 = (bytes) => btoa(String.fromCharCode(...bytes));
const fromB64 = (text) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0));
const squeeze = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

/** The signing key and the lock for a sync secret. */
export async function keysFor(secret) {
  const base = await crypto.subtle.importKey('raw', secret, 'HKDF', false, ['deriveBits', 'deriveKey']);
  const hkdf = (info) => ({ name: 'HKDF', hash: 'SHA-256', salt: enc.encode('multigrid'), info: enc.encode(info) });
  const sign = new Uint8Array(await crypto.subtle.deriveBits(hkdf('multigrid sync signing'), base, 256));
  const lock = await crypto.subtle.deriveKey(hkdf('multigrid sync data'), base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  return { sign, lock };
}

/** The signing key and the lock for a pairing code. Slow on purpose, so codes can't be guessed quickly. */
export async function pairKeysFor(code) {
  const base = await crypto.subtle.importKey('raw', enc.encode(cleanCode(code)), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('multigrid-pair-v1'), iterations: 200000 }, base, 512));
  const lock = await crypto.subtle.importKey('raw', bits.slice(32), 'AES-GCM', false, ['encrypt', 'decrypt']);
  return { sign: bits.slice(0, 32), lock };
}

export async function seal(value, lock) {
  const packed = await squeeze(enc.encode(JSON.stringify(value)), new CompressionStream('deflate-raw'));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, lock, packed));
  const out = new Uint8Array(12 + sealed.length);
  out.set(iv);
  out.set(sealed, 12);
  return toB64(out);
}

/** Anything that isn't ours, or was changed on the way, gives null. */
export async function unseal(text, lock) {
  try {
    const bytes = fromB64(text);
    const packed = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, lock, bytes.slice(12));
    return JSON.parse(new TextDecoder().decode(await squeeze(new Uint8Array(packed), new DecompressionStream('deflate-raw'))));
  } catch {
    return null;
  }
}

/* ---------- Relays ---------- */

let lib = null;
const nostr = () => (lib ||= import('../vendor/nostr-lib.js'));

/** Talks to every relay at once. A relay that drops is tried again, a little later each time. */
function openRelays(filter, onEvent, onReady) {
  const sockets = new Map();
  let stopped = false;
  let readyTold = false;
  const queue = [];
  const tellReady = () => { if (!readyTold) { readyTold = true; onReady?.(); } };
  setTimeout(tellReady, 5000);
  const connect = (url, wait = 0) => {
    if (stopped) return;
    let ws;
    try { ws = new WebSocket(url); } catch { return; }
    sockets.set(url, ws);
    ws.onopen = () => {
      wait = 0;
      if (filter) ws.send(JSON.stringify(['REQ', 'mg', filter]));
      for (const event of queue) ws.send(JSON.stringify(['EVENT', event]));
    };
    ws.onmessage = (message) => {
      let data;
      try { data = JSON.parse(message.data); } catch { return; }
      if (data[0] === 'EVENT' && data[2]) onEvent?.(data[2]);
      if (data[0] === 'EOSE') tellReady();
    };
    ws.onclose = () => {
      if (stopped) return;
      const next = Math.min(60000, (wait || 2500) * 2);
      setTimeout(() => connect(url, next), next);
    };
    ws.onerror = () => ws.close();
  };
  RELAYS.forEach((url) => connect(url));
  return {
    publish(event) {
      // Only the newest note of each kind needs to wait for a relay that's still connecting.
      const dTag = event.tags.find((tag) => tag[0] === 'd')?.[1];
      const same = queue.findIndex((old) => old.kind === event.kind && old.tags.find((tag) => tag[0] === 'd')?.[1] === dTag);
      if (same !== -1) queue.splice(same, 1);
      queue.push(event);
      for (const ws of sockets.values()) if (ws.readyState === 1) ws.send(JSON.stringify(['EVENT', event]));
    },
    stop() {
      stopped = true;
      for (const ws of sockets.values()) ws.close();
    },
  };
}

async function signed(kind, tags, content, sign) {
  const { finalizeEvent } = await nostr();
  return finalizeEvent({ kind, created_at: Math.floor(Date.now() / 1000), tags, content }, sign);
}

/* ---------- This device's sync ---------- */

const readState = () => {
  try {
    const state = JSON.parse(localStorage.getItem(STATE_KEY) || 'null');
    return state && typeof state.secret === 'string' ? state : null;
  } catch {
    return null;
  }
};
const writeState = (state) => {
  try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch { /* not kept */ }
};

export const isSyncing = () => Boolean(readState());
export const lastSynced = () => readState()?.lastSynced || 0;

let engine = null;
// Told when a note from another device arrives: how the device showing a code knows it was used.
const otherWatchers = new Set();

/**
 * Starts syncing on this device, if it's paired. store gives { read(), write(lists), onChange(fn) }
 * for the favorites and layouts; onApplied() runs after changes from another device came in.
 */
export async function startSync(store, onApplied) {
  const state = readState();
  if (!state || engine) return;
  const { sign, lock } = await keysFor(fromB64(state.secret));
  const { getPublicKey } = await nostr();
  const author = getPublicKey(sign);
  const social = syncsSocial();
  let doc = withoutLocalEntries(state.doc, social);
  let lastSent = '';
  let newest = 0;
  let timer = null;
  let sentAt = 0;

  const save = (extra = {}) => writeState({ ...readState(), doc, seen: seenOf(doc), ...extra });
  // Old sync docs may already carry local-only entries; drop them here so they stop travelling.
  if (JSON.stringify(doc) !== JSON.stringify(state.doc || {})) save();
  const send = async () => {
    const body = JSON.stringify(doc);
    if (body === lastSent) return;
    lastSent = body;
    const content = await seal({ by: state.device, items: doc }, lock);
    const at = Math.max(Math.floor(Date.now() / 1000), newest + 1);
    newest = at;
    sentAt = Date.now();
    const { finalizeEvent } = await nostr();
    relays.publish(finalizeEvent({ kind: KIND, created_at: at, tags: [['d', DOC_TAG]], content }, sign));
  };
  const local = () => {
    const lists = store.read();
    // A favorite that is local-only on this device leaves the shared set, but must not become a removal.
    const keep = new Set(lists.favorites.filter((item) => isLocalFavorite(item, social)).map((item) => `f:${item.input}`));
    // With follows kept local, this device's TikTok dock neither travels nor counts as removed for the others.
    // A device that sends no starred list (never had one) isn't removing anyone else's (Nov 29 fix).
    keep.add('tkdock');
    // A device that never set up its Dock sends none; that isn't a removal of the others' Dock.
    keep.add('dock');
    // A device whose Home was never rearranged sends none; that isn't a removal of the others' order.
    keep.add('home');
    const changes = stamp(itemsOf(lists, { social }), readState()?.seen || {}, Date.now(), keep);
    if (!Object.keys(changes).length) return false;
    doc = merge(doc, changes);
    save();
    return true;
  };
  const onEvent = async (event) => {
    if (event.pubkey !== author || event.kind !== KIND) return;
    newest = Math.max(newest, event.created_at || 0);
    const note = await unseal(event.content, lock);
    if (!note || typeof note.items !== 'object') return;
    const incoming = withoutLocalEntries(note.items, social);
    local();
    const merged = merge(doc, incoming);
    const changedHere = JSON.stringify(merged) !== JSON.stringify(doc);
    doc = merged;
    save({ lastSynced: Date.now() });
    if (changedHere) {
      store.write(listsOf(doc, store.read(), { social }));
      onApplied?.();
    }
    if (note.by && note.by !== state.device) otherWatchers.forEach((watch) => watch());
    // The other side was missing something this device has: send the full set back.
    if (JSON.stringify(incoming) !== JSON.stringify(doc)) send();
    else lastSent = JSON.stringify(doc);
  };
  const relays = openRelays({ kinds: [KIND], authors: [author], '#d': [DOC_TAG] }, onEvent, () => {
    // Once the relays have answered: whatever changed here while offline goes out.
    local();
    send();
  });
  // Favorites and layouts go out within seconds, and so does a pause. A place that moves while
  // something plays goes out at most once a minute, so the relays aren't asked every 10 seconds.
  const soon = () => { clearTimeout(timer); timer = null; if (local()) send(); };
  store.onChange((kind) => {
    clearTimeout(timer);
    const wait = kind === 'place' ? Math.max(1500, 60000 - (Date.now() - sentAt)) : 1500;
    timer = setTimeout(soon, wait);
  });
  // Leaving the page or switching away: whatever is waiting goes now.
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && timer) soon(); });
  engine = { relays, sign, lock, stop: () => { relays.stop(); clearTimeout(timer); } };
}

/** Restarts the running engine after this device's YouTube/TikTok choice changes. */
export async function restartSync(store, onApplied) {
  engine?.stop();
  engine = null;
  await startSync(store, onApplied);
}

export function stopSync() {
  engine?.stop();
  engine = null;
  try { localStorage.removeItem(STATE_KEY); } catch { /* nothing kept */ }
}

/**
 * Shows a code for another device: makes this device's sync secret if it has none, and leaves it
 * on the relays for 10 minutes, locked with the code. onJoined() runs once another device syncs.
 */
export async function offerCode(store, onApplied, onJoined) {
  let state = readState();
  if (!state) {
    state = { secret: toB64(crypto.getRandomValues(new Uint8Array(32))), device: toB64(crypto.getRandomValues(new Uint8Array(9))), doc: {}, seen: {} };
    writeState(state);
  }
  const code = newCode();
  const pair = await pairKeysFor(code);
  const until = Math.floor(Date.now() / 1000) + PAIR_MINUTES * 60;
  const note = await signed(KIND, [['d', PAIR_TAG], ['expiration', String(until)]], await seal({ secret: state.secret }, pair.lock), pair.sign);
  const relays = openRelays(null);
  relays.publish(note);
  let joined = false;
  const clear = async () => {
    // The code's note is no longer needed: replaced with an empty one and a request to delete it.
    relays.publish(await signed(KIND, [['d', PAIR_TAG], ['expiration', String(Math.floor(Date.now() / 1000) + 60)]], '', pair.sign));
    relays.publish(await signed(5, [['e', note.id], ['a', `${KIND}:${note.pubkey}:${PAIR_TAG}`]], '', pair.sign));
    setTimeout(() => relays.stop(), 5000);
  };
  setTimeout(() => { if (!joined) clear(); }, PAIR_MINUTES * 60 * 1000);
  const watch = () => {
    if (joined) return;
    joined = true;
    otherWatchers.delete(watch);
    clear();
    onJoined?.();
  };
  otherWatchers.add(watch);
  await startSync(store, onApplied);
  return code;
}

/** Joins with a code shown on another device. Resolves true once the sync secret came across. */
export async function joinWithCode(code, store, onApplied) {
  if (cleanCode(code).length !== 8) return false;
  const pair = await pairKeysFor(code);
  const { getPublicKey } = await nostr();
  const author = getPublicKey(pair.sign);
  const secret = await new Promise((resolve) => {
    const relays = openRelays({ kinds: [KIND], authors: [author], '#d': [PAIR_TAG] }, async (event) => {
      if (event.pubkey !== author) return;
      const found = await unseal(event.content, pair.lock);
      if (typeof found?.secret === 'string') { relays.stop(); resolve(found.secret); }
    });
    setTimeout(() => { relays.stop(); resolve(null); }, 12000);
  });
  if (!secret) return false;
  stopSync();
  writeState({ secret, device: toB64(crypto.getRandomValues(new Uint8Array(9))), doc: {}, seen: {} });
  await startSync(store, onApplied);
  return true;
}
